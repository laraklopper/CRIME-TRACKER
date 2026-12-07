# Crime Alert App — Mongoose Schemas (JavaScript)

All nine models plus the shared constants, ready to copy into `server/`. Written as ES modules for **Mongoose 9**.

## Setup

```bash
npm install mongoose bcryptjs
```

Add `"type": "module"` to `server/package.json` so `import`/`export` work.

```
server/
  constants/
    sa.js
  models/
    index.js
    User.js  Category.js  Alert.js  Zone.js  Subscription.js
    AlertUpdate.js  Notification.js  Flag.js  AuditLog.js
```

## Contents

- [Shared constants](#shared-constants)
- [1. User](#1-user)
- [2. Category](#2-category)
- [3. Alert](#3-alert)
- [4. Zone](#4-zone)
- [5. Subscription](#5-subscription)
- [6. AlertUpdate](#6-alertupdate)
- [7. Notification](#7-notification)
- [8. Flag](#8-flag)
- [9. AuditLog](#9-auditlog)
- [Model index](#model-index)
- [Usage examples](#usage-examples)
- [Notes](#notes)

---

## Shared constants

**File:** `server/constants/sa.js`

SA-specific values and the GeoJSON sub-schemas used by several models.

```js
import mongoose from 'mongoose';

const { Schema } = mongoose;

export const PROVINCES = ['EC', 'FS', 'GP', 'KZN', 'LP', 'MP', 'NC', 'NW', 'WC']; // the 9 SA provinces
export const SA_PHONE = /^(\+27|0)[6-8][0-9]{8}$/; // SA mobile numbers, e.g. 0821234567 or +27821234567
export const SA_POSTAL_CODE = /^\d{4}$/; // SA postal codes are 4 digits

export const ROLES = ['resident', 'partner', 'moderator', 'admin'];
export const SEVERITIES = ['low', 'medium', 'high', 'critical']; // ordered low → high
export const ALERT_STATUSES = ['pending', 'verified', 'resolved', 'dismissed'];
export const CHANNELS = ['push', 'sms', 'email'];

export const MAX_SUBSCRIPTIONS = 5; // per resident
export const MAX_MEDIA = 5; // photos per alert
export const FLAG_HIDE_THRESHOLD = 3; // flags before an alert is auto-hidden
export const ALERT_LIVE_DAYS = 7; // days an alert stays on the live feed

const isLngLat = ([lng, lat] = []) =>
  lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90; // valid world coordinates

// GeoJSON Point — coordinates are [longitude, latitude]
export const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (c) => c.length === 2 && isLngLat(c),
        message: 'coordinates must be [lng, lat]', // longitude first!
      },
    },
  },
  { _id: false } // no _id on the sub-document
);

// GeoJSON Polygon — array of rings; first ring is the outer boundary
export const polygonSchema = new Schema(
  {
    type: { type: String, enum: ['Polygon'], default: 'Polygon' },
    coordinates: {
      type: [[[Number]]], // rings → points → [lng, lat]
      required: true,
      validate: {
        validator: (rings) =>
          rings.length > 0 &&
          rings.every((ring) => {
            const first = ring[0];
            const last = ring[ring.length - 1];
            return (
              ring.length >= 4 && // a triangle needs 4 points (closed)
              ring.every(isLngLat) &&
              first[0] === last[0] &&
              first[1] === last[1] // ring must be closed
            );
          }),
        message: 'polygon rings must be closed and have at least 4 [lng, lat] points',
      },
    },
  },
  { _id: false }
);
```

## 1. User

**File:** `server/models/User.js`

Accounts and roles. Hashes passwords, rounds home locations to ~100 m, and only stores a location with consent.

```js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { PROVINCES, SA_PHONE, ROLES, pointSchema } from '../constants/sa.js';

const { Schema } = mongoose;

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/; // 24h time, e.g. 22:00

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^\S+@\S+\.\S+$/ },
    phone: { type: String, trim: true, match: [SA_PHONE, 'Enter a valid SA mobile number'] }, // optional; needed for SMS
    passwordHash: { type: String, required: true, select: false }, // never returned by default
    role: { type: String, enum: ROLES, default: 'resident' },
    province: { type: String, enum: PROVINCES },
    homeLocation: { type: pointSchema }, // optional; rounded to ~100 m in pre('save')
    isVerified: { type: Boolean, default: false }, // email/phone OTP done
    reputation: { type: Number, default: 0 }, // + confirmed reports, − upheld flags
    notificationPrefs: {
      push: { type: Boolean, default: true },
      sms: { type: Boolean, default: false }, // off by default (costs money)
      email: { type: Boolean, default: true },
      quietHours: {
        start: { type: String, match: HHMM }, // e.g. '22:00'
        end: { type: String, match: HHMM }, // e.g. '06:00'
      },
    },
    consent: {
      // POPIA: record what the user agreed to and when
      terms: { type: Boolean, default: false },
      location: { type: Boolean, default: false }, // may we store homeLocation?
      notifications: { type: Boolean, default: false },
      acceptedAt: Date,
    },
    pushTokens: { type: [String], default: [], select: false }, // FCM / Web Push tokens
    isBanned: { type: Boolean, default: false },
    lastLoginAt: Date,
  },
  { timestamps: true } // createdAt + updatedAt
);

// ---------- Indexes ----------
userSchema.index({ homeLocation: '2dsphere' }); // 2dsphere skips docs without the field
userSchema.index({ role: 1 }); // admin filters

// ---------- Hooks ----------
userSchema.pre('save', function () {
  if (this.isModified('homeLocation') && this.homeLocation?.coordinates) {
    this.homeLocation.coordinates = this.homeLocation.coordinates.map(
      (n) => Math.round(n * 1000) / 1000 // 3 decimals ≈ 100 m (privacy)
    );
  }
  if (this.homeLocation && !this.consent?.location) {
    this.homeLocation = undefined; // no consent → don't store a location
  }
});

// ---------- Methods ----------
userSchema.methods.setPassword = async function (plain) {
  this.passwordHash = await bcrypt.hash(plain, 12); // 12 salt rounds
};

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash); // needs .select('+passwordHash')
};

userSchema.methods.isStaff = function () {
  return ['moderator', 'partner', 'admin'].includes(this.role);
};

// Strip secrets whenever a user is sent as JSON
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.pushTokens;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('User', userSchema);
```

## 2. Category

**File:** `server/models/Category.js`

Crime types. The slug is generated from the name.

```js
import mongoose from 'mongoose';
import { SEVERITIES } from '../constants/sa.js';

const { Schema } = mongoose;

const toSlug = (s) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); // "Armed robbery" → "armed-robbery"

const categorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 60 },
    slug: { type: String, unique: true, lowercase: true, trim: true }, // set from name if empty
    icon: { type: String, trim: true }, // icon key for the React map, e.g. 'car'
    defaultSeverity: { type: String, enum: SEVERITIES, default: 'medium' }, // pre-fills the report form
    isActive: { type: Boolean, default: true }, // soft-disable instead of delete
    sortOrder: { type: Number, default: 0 }, // order in dropdowns
  },
  { timestamps: true }
);

categorySchema.pre('validate', function () {
  if (!this.slug && this.name) this.slug = toSlug(this.name);
});

export default mongoose.model('Category', categorySchema);
```

## 3. Alert

**File:** `server/models/Alert.js`

The core record. Auto-assigns its zone, sets `expiresAt`, stamps verify/resolve times, and hides anonymous reporters with `toPublicJSON()`.

```js
import mongoose from 'mongoose';
import {
  PROVINCES, SA_POSTAL_CODE, SEVERITIES, ALERT_STATUSES,
  MAX_MEDIA, ALERT_LIVE_DAYS, pointSchema,
} from '../constants/sa.js';

const { Schema } = mongoose;
const DAY_MS = 24 * 60 * 60 * 1000;

const mediaSchema = new Schema(
  {
    url: { type: String, required: true }, // storage URL (EXIF already stripped)
    type: { type: String, enum: ['image'], default: 'image' }, // images only in v1
  },
  { _id: false }
);

const alertSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 }, // strip HTML before saving
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    severity: { type: String, enum: SEVERITIES, required: true },
    status: { type: String, enum: ALERT_STATUSES, default: 'pending' }, // only 'verified' is broadcast
    location: { type: pointSchema, required: true }, // where it happened
    address: {
      street: { type: String, trim: true },
      suburb: { type: String, trim: true },
      city: { type: String, trim: true },
      province: { type: String, enum: PROVINCES },
      postalCode: { type: String, match: SA_POSTAL_CODE },
    },
    zone: { type: Schema.Types.ObjectId, ref: 'Zone' }, // set automatically in pre('save')
    occurredAt: {
      type: Date,
      required: true,
      validate: { validator: (d) => d <= new Date(), message: 'occurredAt cannot be in the future' },
    },
    reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // kept even if anonymous
    isAnonymous: { type: Boolean, default: false }, // hide reporter from the public
    media: {
      type: [mediaSchema],
      default: [],
      validate: { validator: (m) => m.length <= MAX_MEDIA, message: `max ${MAX_MEDIA} photos` },
    },
    sapsCaseNumber: { type: String, trim: true, maxlength: 40 }, // optional CAS number from the reporter
    confirmationCount: { type: Number, default: 0, min: 0 }, // updated by AlertUpdate hook
    flagCount: { type: Number, default: 0, min: 0 }, // updated by Flag hook
    isHidden: { type: Boolean, default: false }, // auto-hidden after too many flags
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: Date,
    resolvedAt: Date,
    expiresAt: { type: Date }, // drops off the live feed — NOT a TTL delete
  },
  { timestamps: true }
);

// ---------- Indexes ----------
alertSchema.index({ location: '2dsphere' }); // near-me + fan-out queries
alertSchema.index({ status: 1, occurredAt: -1 }); // public feed
alertSchema.index({ zone: 1, status: 1, occurredAt: -1 }); // zone feed
alertSchema.index({ category: 1, occurredAt: -1 }); // trend stats
alertSchema.index({ reportedBy: 1, createdAt: -1 }); // my reports + rate limiting

// ---------- Hooks ----------
alertSchema.pre('validate', function () {
  if (!this.expiresAt && this.occurredAt) {
    this.expiresAt = new Date(this.occurredAt.getTime() + ALERT_LIVE_DAYS * DAY_MS); // default: 7 days live
  }
});

alertSchema.pre('save', async function () {
  if (this.isModified('location')) {
    const Zone = mongoose.model('Zone'); // looked up at runtime to avoid circular imports
    const zone = await Zone.findOne({
      boundary: { $geoIntersects: { $geometry: this.location } }, // point inside polygon
    }).select('_id');
    this.zone = zone?._id; // undefined if outside every zone
  }
  if (this.isModified('status')) {
    if (this.status === 'verified' && !this.verifiedAt) this.verifiedAt = new Date();
    if (this.status === 'resolved' && !this.resolvedAt) this.resolvedAt = new Date();
  }
});

// ---------- Query helpers ----------
alertSchema.query.live = function () {
  return this.where({ status: 'verified', isHidden: false, expiresAt: { $gt: new Date() } }); // Alert.find().live()
};

// ---------- Methods ----------
// Safe JSON for a given viewer: hides reporter on anonymous alerts unless viewer is staff or the reporter
alertSchema.methods.toPublicJSON = function (viewer) {
  const obj = this.toJSON();
  const reporterId = String(this.reportedBy?._id ?? this.reportedBy);
  const canSeeReporter =
    viewer && (['moderator', 'partner', 'admin'].includes(viewer.role) || String(viewer._id) === reporterId);
  if (this.isAnonymous && !canSeeReporter) delete obj.reportedBy;
  delete obj.__v;
  return obj;
};

export default mongoose.model('Alert', alertSchema);
```

## 4. Zone

**File:** `server/models/Zone.js`

Watch areas as GeoJSON polygons, with partner managers and optional private membership.

```js
import mongoose from 'mongoose';
import { PROVINCES, polygonSchema } from '../constants/sa.js';

const { Schema } = mongoose;

const zoneSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 }, // e.g. 'Ward 23 Neighbourhood Watch'
    description: { type: String, trim: true, maxlength: 500 },
    boundary: { type: polygonSchema, required: true }, // GeoJSON polygon, [lng, lat]
    province: { type: String, enum: PROVINCES, required: true },
    type: { type: String, enum: ['cpf', 'neighbourhood_watch', 'estate', 'suburb'], required: true },
    managers: [{ type: Schema.Types.ObjectId, ref: 'User' }], // partners who verify alerts here
    isPublic: { type: Boolean, default: true }, // private zones need approval to follow
    approvedUsers: [{ type: Schema.Types.ObjectId, ref: 'User' }], // used only when isPublic = false
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// ---------- Indexes ----------
zoneSchema.index({ boundary: '2dsphere' }); // point-in-zone lookups
zoneSchema.index({ managers: 1 }); // "zones I manage"
zoneSchema.index({ province: 1, name: 1 });

// ---------- Methods ----------
zoneSchema.methods.isManagedBy = function (userId) {
  return this.managers.some((m) => String(m) === String(userId));
};

zoneSchema.methods.canFollow = function (userId) {
  return this.isPublic || this.approvedUsers.some((u) => String(u) === String(userId)); // private zones need approval
};

export default mongoose.model('Zone', zoneSchema);
```

## 5. Subscription

**File:** `server/models/Subscription.js`

Radius or zone alert areas. Enforces the 5-per-user limit and checks severity/category with `matches()`.

```js
import mongoose from 'mongoose';
import { SEVERITIES, CHANNELS, MAX_SUBSCRIPTIONS, pointSchema } from '../constants/sa.js';

const { Schema } = mongoose;

const subscriptionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['radius', 'zone'], required: true },
    label: { type: String, trim: true, maxlength: 40 }, // e.g. 'Home', 'Work'
    center: {
      type: pointSchema,
      required: function () { return this.type === 'radius'; }, // only for radius subs
    },
    radiusKm: {
      type: Number,
      min: 0.5,
      max: 20, // must match the fan-out maxDistance (20 km)
      required: function () { return this.type === 'radius'; },
    },
    zone: {
      type: Schema.Types.ObjectId,
      ref: 'Zone',
      required: function () { return this.type === 'zone'; }, // only for zone subs
    },
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }], // empty = all categories
    minSeverity: { type: String, enum: SEVERITIES, default: 'medium' },
    channels: {
      type: [{ type: String, enum: CHANNELS }],
      default: ['push'],
      validate: { validator: (c) => c.length > 0, message: 'choose at least one channel' },
    },
    isActive: { type: Boolean, default: true }, // pause without deleting
  },
  { timestamps: true }
);

// ---------- Indexes ----------
subscriptionSchema.index({ center: '2dsphere' }); // radius fan-out (zone subs have no center and are skipped)
subscriptionSchema.index({ zone: 1, isActive: 1 }); // zone fan-out
subscriptionSchema.index({ user: 1 }); // manage my subscriptions

// ---------- Hooks ----------
subscriptionSchema.pre('validate', async function () {
  // Clear fields that don't belong to the chosen type
  if (this.type === 'radius') this.zone = undefined;
  if (this.type === 'zone') { this.center = undefined; this.radiusKm = undefined; }

  if (this.isNew) {
    const count = await this.constructor.countDocuments({ user: this.user });
    if (count >= MAX_SUBSCRIPTIONS) {
      this.invalidate('user', `You can have at most ${MAX_SUBSCRIPTIONS} alert areas`); // fails validation
    }
  }
});

// ---------- Methods ----------
// Does a verified alert pass this subscription's filters? (distance/zone is checked by the fan-out query)
subscriptionSchema.methods.matches = function (alert) {
  const severityOk = SEVERITIES.indexOf(alert.severity) >= SEVERITIES.indexOf(this.minSeverity);
  const alertCategory = String(alert.category?._id ?? alert.category);
  const categoryOk = this.categories.length === 0 || this.categories.some((c) => String(c) === alertCategory);
  return this.isActive && severityOk && categoryOk;
};

export default mongoose.model('Subscription', subscriptionSchema);
```

## 6. AlertUpdate

**File:** `server/models/AlertUpdate.js`

Comments, confirmations and status changes. One confirmation per user per alert; keeps `confirmationCount` in sync.

```js
import mongoose from 'mongoose';
import { ALERT_STATUSES } from '../constants/sa.js';

const { Schema } = mongoose;

const alertUpdateSchema = new Schema(
  {
    alert: { type: Schema.Types.ObjectId, ref: 'Alert', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['comment', 'confirmation', 'status_change'], required: true },
    body: {
      type: String,
      trim: true,
      maxlength: 500,
      required: function () { return this.type === 'comment'; }, // comments need text
    },
    fromStatus: {
      type: String,
      enum: ALERT_STATUSES,
      required: function () { return this.type === 'status_change'; },
    },
    toStatus: {
      type: String,
      enum: ALERT_STATUSES,
      required: function () { return this.type === 'status_change'; },
    },
    isHidden: { type: Boolean, default: false }, // moderators can hide abusive comments
  },
  { timestamps: true }
);

// ---------- Indexes ----------
alertUpdateSchema.index({ alert: 1, createdAt: 1 }); // alert timeline, oldest first
alertUpdateSchema.index(
  { alert: 1, author: 1 },
  { unique: true, partialFilterExpression: { type: 'confirmation' } } // one confirmation per user per alert
);

// ---------- Hooks ----------
alertUpdateSchema.pre('save', function () {
  this.$locals.wasNew = this.isNew; // remember for post('save')
});

alertUpdateSchema.post('save', async function (doc) {
  if (doc.$locals.wasNew && doc.type === 'confirmation') {
    await mongoose.model('Alert').updateOne({ _id: doc.alert }, { $inc: { confirmationCount: 1 } }); // keep counter in sync
  }
});

export default mongoose.model('AlertUpdate', alertUpdateSchema);
```

## 7. Notification

**File:** `server/models/Notification.js`

Delivery log. Unique per user + alert + channel; auto-deleted after 90 days.

```js
import mongoose from 'mongoose';

const { Schema } = mongoose;

const NINETY_DAYS = 90 * 24 * 60 * 60; // seconds

const notificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    alert: { type: Schema.Types.ObjectId, ref: 'Alert', required: true },
    channel: { type: String, enum: ['push', 'sms', 'email', 'in_app'], required: true },
    status: { type: String, enum: ['queued', 'sent', 'failed', 'read'], default: 'queued' },
    attempts: { type: Number, default: 0 }, // retry counter for the worker
    error: { type: String, maxlength: 500 }, // provider error message
    sentAt: Date,
    readAt: Date,
  },
  { timestamps: true }
);

// ---------- Indexes ----------
notificationSchema.index({ user: 1, alert: 1, channel: 1 }, { unique: true }); // never send the same alert twice
notificationSchema.index({ user: 1, status: 1, createdAt: -1 }); // inbox + unread count
notificationSchema.index({ status: 1, attempts: 1 }); // worker picks up queued/failed
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: NINETY_DAYS }); // TTL: auto-delete after 90 days

// ---------- Statics ----------
notificationSchema.statics.unreadCount = function (userId) {
  return this.countDocuments({ user: userId, channel: 'in_app', status: { $ne: 'read' } }); // navbar bell
};

export default mongoose.model('Notification', notificationSchema);
```

## 8. Flag

**File:** `server/models/Flag.js`

Reports of bad alerts. Bumps `flagCount` and auto-hides the alert at 3 flags.

```js
import mongoose from 'mongoose';
import { FLAG_HIDE_THRESHOLD } from '../constants/sa.js';

const { Schema } = mongoose;

const flagSchema = new Schema(
  {
    alert: { type: Schema.Types.ObjectId, ref: 'Alert', required: true },
    reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reason: {
      type: String,
      enum: ['false_report', 'duplicate', 'offensive', 'personal_info', 'other'],
      required: true,
    },
    details: { type: String, trim: true, maxlength: 300 },
    status: { type: String, enum: ['open', 'upheld', 'rejected'], default: 'open' },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' }, // moderator
    resolvedAt: Date,
  },
  { timestamps: true }
);

// ---------- Indexes ----------
flagSchema.index({ alert: 1, reportedBy: 1 }, { unique: true }); // one flag per user per alert
flagSchema.index({ status: 1, createdAt: 1 }); // moderation queue, oldest first

// ---------- Hooks ----------
flagSchema.pre('save', function () {
  this.$locals.wasNew = this.isNew;
  if (this.isModified('status') && this.status !== 'open' && !this.resolvedAt) this.resolvedAt = new Date();
});

flagSchema.post('save', async function (doc) {
  if (!doc.$locals.wasNew) return;
  const Alert = mongoose.model('Alert');
  const alert = await Alert.findByIdAndUpdate(doc.alert, { $inc: { flagCount: 1 } }, { new: true }); // bump counter
  if (alert && alert.flagCount >= FLAG_HIDE_THRESHOLD && !alert.isHidden) {
    await Alert.updateOne({ _id: alert._id }, { isHidden: true }); // auto-hide until a moderator reviews
  }
});

export default mongoose.model('Flag', flagSchema);
```

## 9. AuditLog

**File:** `server/models/AuditLog.js`

Moderator and admin actions. Never edited; auto-deleted after 2 years.

```js
import mongoose from 'mongoose';

const { Schema } = mongoose;

const TWO_YEARS = 2 * 365 * 24 * 60 * 60; // seconds

const auditLogSchema = new Schema(
  {
    actor: { type: Schema.Types.ObjectId, ref: 'User', required: true }, // who did it
    action: { type: String, required: true, trim: true }, // e.g. 'alert.verify', 'user.ban', 'flag.uphold'
    entityType: {
      type: String,
      enum: ['Alert', 'User', 'Zone', 'Category', 'Flag', 'AlertUpdate'],
      required: true,
    },
    entityId: { type: Schema.Types.ObjectId, required: true, refPath: 'entityType' }, // dynamic ref
    meta: { type: Schema.Types.Mixed }, // before/after snapshot — never passwords or tokens
    ip: { type: String }, // request IP for security reviews
  },
  { timestamps: { createdAt: true, updatedAt: false } } // logs are never edited
);

// ---------- Indexes ----------
auditLogSchema.index({ actor: 1, createdAt: -1 }); // "what did this moderator do?"
auditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 }); // history of one record
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: TWO_YEARS }); // TTL: auto-delete after 2 years

// ---------- Statics ----------
auditLogSchema.statics.record = function ({ actor, action, entity, meta, ip }) {
  return this.create({
    actor,
    action,
    entityType: entity.constructor.modelName, // e.g. 'Alert'
    entityId: entity._id,
    meta,
    ip,
  });
};

export default mongoose.model('AuditLog', auditLogSchema);
```

## Model index

**File:** `server/models/index.js`

Import this once at startup so every model is registered before hooks call `mongoose.model()`.

```js
// Import every model once so mongoose.model('Name') works anywhere (hooks use it)
export { default as User } from './User.js';
export { default as Category } from './Category.js';
export { default as Alert } from './Alert.js';
export { default as Zone } from './Zone.js';
export { default as Subscription } from './Subscription.js';
export { default as AlertUpdate } from './AlertUpdate.js';
export { default as Notification } from './Notification.js';
export { default as Flag } from './Flag.js';
export { default as AuditLog } from './AuditLog.js';
```

---

## Usage examples

```js
import { Alert, Subscription, AuditLog } from './models/index.js';

// Live alerts within 5 km, nearest first
const alerts = await Alert.find({
  location: { $nearSphere: { $geometry: { type: 'Point', coordinates: [lng, lat] }, $maxDistance: 5000 } },
}).live().populate('category', 'name icon'); // .live() = verified, not hidden, not expired

// Verify an alert and log it
alert.status = 'verified'; // pre('save') sets verifiedAt
alert.verifiedBy = req.user._id;
await alert.save();
await AuditLog.record({ actor: req.user._id, action: 'alert.verify', entity: alert, ip: req.ip });

// Send an alert to the client without exposing an anonymous reporter
res.json(alert.toPublicJSON(req.user));

// Radius fan-out (search to the 20 km max, then each sub's own radius)
const subs = await Subscription.aggregate([
  { $geoNear: { near: alert.location, distanceField: 'distM', maxDistance: 20000, query: { type: 'radius', isActive: true } } },
  { $match: { $expr: { $lte: ['$distM', { $multiply: ['$radiusKm', 1000] }] } } },
]);
```

## Notes

- **Coordinates are `[longitude, latitude]`.** Johannesburg is `[28.0473, -26.2041]`. Swapping them puts points in the wrong place, and the validators only catch values outside the valid range.
- **Subscription geo index:** a plain `2dsphere` index on `center` is used instead of a partial index. 2dsphere indexes skip documents without the field, so zone subscriptions are left out automatically, and `$geoNear` works reliably.
- **Private zones:** `Zone.approvedUsers` is new compared with the planning doc. It holds who may follow a private zone, such as an estate.
- **Alert.isHidden** is also new. It's set by the Flag hook at 3 flags and excluded by `.live()`.
- **Hooks only run on `save()` / `create()`.** `updateOne` and `findOneAndUpdate` skip them, so change alert status with `save()` if you need `verifiedAt` and the zone lookup.
- **TTL indexes** (notifications 90 days, audit logs 2 years) are created by MongoDB when the app starts with `autoIndex` on. In production, run `Model.syncIndexes()` once in a migration script instead.
- **Role checks** belong in Express middleware. `toPublicJSON(viewer)` only controls what one response shows.
