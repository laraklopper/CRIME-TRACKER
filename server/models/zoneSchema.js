const mongoose = require('mongoose');
const { pointSchema} = require('../util/schemaUtil');

const zoneSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true, 
        trim: true,
        maxlength: 100 
    },
    zoneType: { 
        type: String, 
        enum: ['estate', 'suburb'], 
        required: true 
    },
    location: {
        type: pointSchema,
        required: true
    },
    isPublic: {
        type: Boolean,
        default:false
    },
   manager :{
     type: mongoose.SchemaTypes.ObjectId,
     ref: 'User', // partners who verify alerts here
   }
});