const mongoose = require('mongoose');
const { SEVERITIES, ALERT_STATUSES, pointSchema, ALERT_LIVE_DAYS, MAX_MEDIA } = require('../util/schemaUtil');
const DAY_MS = 24 * 60 * 60 * 1000;

const mediaSchema = new mongoose.Schema(
  {
    url: { // storage URL (EXIF already stripped)
        type: String, 
        required: true 
    }, 
    type: { // images only in v1
        type: String, 
        enum: ['image'], 
        default: 'image' 
    }, 
  },
  { _id: false }
);

const alertSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true, 
        trim: true, 
        maxlength: 120 
    },
    description: { 
        type: String, 
        required: true, 
        trim: true, 
        maxlength: 2000 
    }, // strip HTML before saving
    category: { 
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'Category', 
        required: true 
    },
    severity: { 
        type: String, 
        enum: SEVERITIES, 
        required: true 
    },
    location: { 
        type: pointSchema, 
        required: true 
    }, // where it happened
    //Optional readable description of the location (street, suburb, landmark)
    address: {
        type: String,
        trim: true,
        maxlength: 200
    },
    // Field for alert date
    alertDate: {
      type: Date,
      required: true,
      validate: { 
        validator: (d) => d <= new Date(), 
        message: 'occurredAt cannot be in the future' },
    },
    //Field for User who reported the alert
    reportedBy: { 
        type: mongoose.SchemaTypes.ObjectId, 
        ref: 'User', 
        required: true 
    }, // kept even if anonymous
    //Optional field if user who reported the alert wants to be kept anonymous
    isAnonymous: { 
        type: Boolean, 
        default: false 
    }, 
    //Field for alert media
    media: {
      type: [mediaSchema],
      default: [],
      validate: { 
        validator: (m) => m.length <= MAX_MEDIA, 
        message: `max ${MAX_MEDIA} photos` },
    },
    //Field for how many users confirmed the alert/report
    confirmationCount: {
        type: Number,
        default: 0,
        min: 0
    },
    //Field for the users who confirmed the alert (one confirmation per user).
    //Never sent to the client: toPublicJSON replaces it with confirmedByMe
    confirmedBy: {
        type: [{ type: mongoose.SchemaTypes.ObjectId, ref: 'User' }],
        default: [],
    },
    //=========NESTED alertVerification OBJECT================
    alertVerification: { 
        //Field for admin user who verified the alert (empty until an admin verifies it)
        verifiedBy: {
            type: mongoose.SchemaTypes.ObjectId,
            ref: 'User',
        },
        //Field for verification date
        date:{
            type: Date,
              validate: { 
                validator: (d) => d <= new Date(), 
                message: 'verification cannot be in the future' },
             },
        //Field for alert status
        status: { 
            type: String, 
            enum: ALERT_STATUSES, 
            default: 'pending', // only 'verified' is broadcast  
    }, 
    },
    // expiresAt: { 
    //     type: Date 
    // }, // drops off the live feed — NOT a TTL delete
  },
  { timestamps: true }
);

// ---------- Indexes ----------
// alertSchema.index({ location: '2dsphere' }); // near-me + fan-out queries
// alertSchema.index({ status: 1, occurredAt: -1 }); // public feed
// alertSchema.index({ zone: 1, status: 1, occurredAt: -1 }); // zone feed
// alertSchema.index({ category: 1, occurredAt: -1 }); // trend stats
// alertSchema.index({ reportedBy: 1, createdAt: -1 }); // my reports + rate limiting

// ---------- Hooks ----------
alertSchema.pre('validate', function () {
  if (!this.expiresAt && this.occurredAt) {
    this.expiresAt = new Date(this.occurredAt.getTime() + ALERT_LIVE_DAYS * DAY_MS); // default: 7 days live
  }
});

// alertSchema.pre('save', async function () {
//   if (this.isModified('location')) {
//     const Zone = mongoose.model('Zone'); // looked up at runtime to avoid circular imports
//     const zone = await Zone.findOne({
//       boundary: { $geoIntersects: { $geometry: this.location } }, // point inside polygon
//     }).select('_id');
//     this.zone = zone?._id; // undefined if outside every zone
//   }
//   if (this.isModified('status')) {
//     if (this.status === 'verified' && !this.verifiedAt) this.verifiedAt = new Date();
//     if (this.status === 'resolved' && !this.resolvedAt) this.resolvedAt = new Date();
//   }
// });

// ---------- Query helpers ----------
alertSchema.query.live = function () {
  return this.where({ status: 'verified', isHidden: false, expiresAt: { $gt: new Date() } }); // Alert.find().live()
};

// ---------- Methods ----------
/*Safe JSON for a given viewer: hides reporter on anonymous alerts unless viewer is staff or the reporter.
viewer is usually req.user from checkJwtToken ({ userId, username, isAdmin })*/
alertSchema.methods.toPublicJSON = function (viewer) {
  const obj = this.toJSON();
  const reporterId = String(this.reportedBy?._id ?? this.reportedBy);
  const viewerId = String(viewer?.userId ?? viewer?._id ?? '');
  const canSeeReporter =
    viewer && (viewer.isAdmin === true || ['moderator', 'partner', 'admin'].includes(viewer.role) || viewerId === reporterId);
  // Populated users only expose _id and username (no user virtuals or private details)
  const slimUser = (user) => (user && typeof user === 'object' && user.username !== undefined
    ? { _id: user._id, username: user.username }
    : user);
  obj.reportedBy = slimUser(obj.reportedBy);
  if (obj.alertVerification) obj.alertVerification.verifiedBy = slimUser(obj.alertVerification.verifiedBy);
  if (this.isAnonymous && !canSeeReporter) delete obj.reportedBy;
  // Only tell the viewer if they confirmed / reported it, never who else confirmed it
  obj.confirmedByMe = Boolean(viewerId) && (this.confirmedBy || []).some((id) => String(id) === viewerId);
  obj.isOwnAlert = Boolean(viewerId) && viewerId === reporterId;
  delete obj.confirmedBy;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('Alert', alertSchema);