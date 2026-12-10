const mongoose = require('mongoose');
const ZONE_TYPES = ['Estate', 'Suburb', 'Rural', 'Other']// Must match ZONE_TYPES in client/src/util/alertUtil.js

const zoneSchema = new mongoose.Schema({
    zoneName: {
        type: String,
        required: [true, 'Zone Name is required'],
        trim: true,
        maxlength: [100, 'Zone Name cannot exceed 100 characters'],
    },
    // =======NESTED ZONE DETAILS OBJECT========
    zoneDetails:{
     zoneType: {
        type: String,
        enum: { values: ZONE_TYPES, message: 'Please select a valid zone type' },
        trim: true,
        required: [true, 'Zone type is required'],
    },
     // optional
    description: {// e.g Farm
        type: String,
        maxlength: [300, 'Zone Description cannot exceed 300 characters'],
        trim: true,
    },
    isPublic: {
        type: Boolean,
        default: true,
    },
    // Field for city or town
    city: {
        type: String,
        required: [true, 'City or town is required'],
        trim: true,
        minlength: [2, 'City or town name must be at least 2 characters long'],
        maxlength: [50, 'City or town name cannot exceed 50 characters'],
    },
   },
    //Field for user responsible for zone (optional, must live in zoneDetails.city)
     zoneManager :{
     type: mongoose.SchemaTypes.ObjectId,
     ref: 'User',
   },
   /*True once the zoneManager has accepted the request (PATCH /zones/acceptManager/:id).
   Reset to false whenever a new zoneManager is assigned*/
   managerVerified: {
    type: Boolean,
    default: false,
   },
    isActive: {
    type: Boolean,
    default: true,
   },
   // Admin who added the zone (taken from the JWT in POST /zones/addZone)
   addedBy:{
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: true
});

module.exports = mongoose.model('Zone', zoneSchema)
module.exports.ZONE_TYPES = ZONE_TYPES
