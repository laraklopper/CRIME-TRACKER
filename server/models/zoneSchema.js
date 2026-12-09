const mongoose = require('mongoose');
const { pointSchema} = require('../util/schemaUtil');
const ZONE_TYPES =['Estate', 'Suburb', 'Rural', 'Other']

const zoneSchema = new mongoose.Schema({
    zoneName: { 
        type: String, 
        required: [true, 'Zone Name is required'], 
        trim: true,
        maxlength: [200, 'Zone Name cannot exceed 100 characters'],
    },
    // =======NESTED ZONE DETAILS OBJECT========
    zoneDetails:{
     zoneType: { 
        type: String, 
        enum: ZONE_TYPES,
        trim: true, 
        required: true, 
    },
     // optional
    description: {// e.g Farm
        type: String,
        maxlength: [300, 'Zone Description cannot exceed 350 characters'],
        trim: true,
    },
    isPublic: {
        type: Boolean,
        default: true,
    },
   },
//    ======NESTED ZONE LOCATION DETAILS OBJECT==============
    locationDetails :{
    location: {
        type: pointSchema,
        required: true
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
    //Field for user responsible for zone
     zoneManager :{
     type: mongoose.SchemaTypes.ObjectId,
     ref: 'User', 
   },
    isActive: {
    type: Boolean,
    default: true,
   },
   addedBy:{
        type: mongoose.SchemaTypes.ObjectId,
        ref: User,
        required: true,
    },
}, {
    timestamps: true
});

export default mongoose.default('Zone', zoneSchema)