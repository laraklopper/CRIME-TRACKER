const mongoose = require('mongoose');
const { pointSchema} = require('../util/schemaUtil');
const ZONE_TYPES =['Estate', 'Suburb', 'Rural', 'Other']
const zoneSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true, 
        trim: true,
        maxlength: 100 
    },
    addedBy:{
        type: mongoose.SchemaTypes.ObjectId,
        ref: User,
        required: true,
    },
    zoneType: { 
        type: String, 
        enum: ZONE_TYPES, 
        required: true, 
    },
     // optional
    description: {//Farm
        type: String,
        maxlength: 100,
    },
    // Field for city or town
    city: {
        type: String,
        required: [true, 'City or town is required'],
        trim: true,
        minlength: [2, 'City or town name must be at least 2 characters long'],
        maxlength: [50, 'City or town name cannot exceed 50 characters'],
    },
     location: {
        type: pointSchema,
        required: true
    },
    isPublic: {
        type: Boolean,
        default:false
    },
    // admin user responsible for zone
   zoneManager :{
     type: mongoose.SchemaTypes.ObjectId,
     ref: 'User', // partners who verify alerts here
   },
   isActive: {
    type: Boolean,
    default: true,
   }
});

export default mongoose.default('Zone', zoneSchema)