//alertSchema.js
// Mongoose model for a crime/safety alert reported by a user.
// Alerts start as 'pending' and only appear on the live feed once an admin verifies them.
const mongoose = require('mongoose');
// IMPORT UTILITY FUNCTIONS
// SEVERITIES / ALERT_STATUSES: allowed enum values
// pointSchema: GeoJSON Point sub-schema for the alert location
// ALERT_LIVE_DAYS: how many days an alert stays on the live feed
// MAX_MEDIA: maximum number of photos per alert
const {DAY_MS, SEVERITIES, ALERT_STATUSES, pointSchema, ALERT_LIVE_DAYS, MAX_MEDIA } = require('../util/schemaUtil');

// ---------- Media sub-schema ----------
// A single photo attached to an alert. Stored inside the alert's media array,
// so it doesn't need its own _id.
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

// ---------- Alert schema ----------
const alertSchema = new mongoose.Schema({
    //Short headline for the alert (shown in lists / map popups)
    title: {
        type: String,
        required: [true, 'alert title is required'],
        trim: true,
        maxlength: 120
    },
    //Full details of what happened
    description: {
        type: String,
        required: [true, 'alert description is required'],
        trim: true,
        maxlength: 2000
    }, // strip HTML before saving
    //Type of incident (references the Category collection)
    category: {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'Category',
        required: [true, 'alert category is required']
    },
    //How serious the incident is (must be one of SEVERITIES)
    severity: {
        type: String,
        enum: SEVERITIES,
        trim: true,
        required: [true, 'alert severity is required']
    },
    //GeoJSON point (coordinates) used for map display and geo queries
    location: {
        type: pointSchema,
        required: [true, 'alert location is required']
    }, // where it happened
    //Optional readable description of the location (street, suburb, landmark)
    address: {
        type: String,
        trim: true,
        maxlength: 200
    },
    zone:{
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'Zone',
    },
    city: {
      type: String,
      trim: true,
      required: [true, 'City or Town is required'],
      minlength: [2, 'City or town name must be at least 2 characters long'],
      maxlength: [50, 'City or town name cannot exceed 50 characters'],
    },
    // Field for alert date (when the incident happened, not when it was reported)
    alertDate: {
      type: Date,
      required: [true, 'alert date is required'],
      // Reject dates in the future
      validate: {
        validator: (d) => d <= new Date(),
        message: 'alert date cannot be in the future' },
    },
    //Field for User who reported the alert
    reportedBy: {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'User',
        required: true
    }, // kept even if anonymous
    //Optional field if user who reported the alert wants to be kept anonymous
    //(reporter is hidden from other users in toPublicJSON)
    isAnonymous: {
        type: Boolean,
        default: false
    },
    //Field for alert media (photos), limited to MAX_MEDIA items
    media: {
      type: [mediaSchema],
      default: [],
      validate: {
        validator: (m) => m.length <= MAX_MEDIA,
        message: `max ${MAX_MEDIA} photos` },
    },
    //Field for how many users confirmed the alert/report
    //(should match confirmedBy.length so it can be read without loading the array)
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
    //Tracks the admin review of the alert
    alertVerification: {
        //Field for admin user who verified the alert (empty until an admin verifies it)
        verifiedBy: {
            type: mongoose.SchemaTypes.ObjectId,
            ref: 'User',
        },
        //Field for verification date (cannot be in the future)
        date:{
            type: Date,
              validate: {
                validator: (d) => d <= new Date(),
                message: 'verification cannot be in the future' },
             },
        //Field for alert status (one of ALERT_STATUSES, starts as 'pending')
        status: {
            type: String,
            enum: ALERT_STATUSES,
            default: 'pending', // only 'verified' is broadcast
    },
    },
    //Date the alert drops off the live feed (set by the pre('validate') hook) — NOT a TTL delete
    expiresAt: {
        type: Date
    },
  },
  // Adds createdAt and updatedAt fields automatically
  { timestamps: true }
);




// ---------- Hooks ----------
// Before validation: if no expiry date is set, give the alert a default
// expiry of ALERT_LIVE_DAYS after the incident date.
alertSchema.pre('validate', function () {
  if (!this.expiresAt && this.alertDate) {
    this.expiresAt = new Date(this.alertDate.getTime() + ALERT_LIVE_DAYS * DAY_MS); // default: 7 days live
  }
});
// ---------- Query helpers ----------
// Chainable filter for alerts that should show on the live feed:
// verified and not yet expired. Usage: Alert.find().live()
alertSchema.query.live = function () {
  return this.where({ 'alertVerification.status': 'verified', expiresAt: { $gt: new Date() } }); // Alert.find().live()
};

// ---------- Methods ----------
/*Safe JSON for a given viewer: hides reporter on anonymous alerts unless viewer is staff or the reporter.
viewer is usually req.user from checkJwtToken ({ userId, username, isAdmin })*/
alertSchema.methods.toPublicJSON = function (viewer) {
  const obj = this.toJSON();
  // Normalise IDs to strings so they can be compared
  // (reportedBy may be a populated user object or just an ObjectId)
  const reporterId = String(this.reportedBy?._id ?? this.reportedBy);
  const viewerId = String(viewer?.userId ?? viewer?._id ?? '');
  // Staff roles and the original reporter may always see who reported the alert
  const canSeeReporter =
    viewer && (viewer.isAdmin === true || ['moderator', 'partner', 'admin'].includes(viewer.role) || viewerId === reporterId);
  // Populated users only expose _id and username (no user virtuals or private details)
  const slimUser = (user) => (user && typeof user === 'object' && user.username !== undefined
    ? { _id: user._id, username: user.username }
    : user);
  obj.reportedBy = slimUser(obj.reportedBy);
  if (obj.alertVerification) obj.alertVerification.verifiedBy = slimUser(obj.alertVerification.verifiedBy);
  // Remove the reporter entirely for anonymous alerts when the viewer isn't allowed to see it
  if (this.isAnonymous && !canSeeReporter) delete obj.reportedBy;
  // Only tell the viewer if they confirmed / reported it, never who else confirmed it
  obj.confirmedByMe = Boolean(viewerId) && (this.confirmedBy || []).some((id) => String(id) === viewerId);
  obj.isOwnAlert = Boolean(viewerId) && viewerId === reporterId;
  // Strip internal fields before sending to the client
  delete obj.confirmedBy;
  delete obj.__v;
  return obj;
};

// Export the compiled model (collection: 'alerts')
module.exports = mongoose.model('Alert', alertSchema);
