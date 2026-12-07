const mongoose = require('mongoose');
import { polygonSchema } from '../util/schemaUtil';
import { PROVINCES } from '../util/userUtil';

const zoneSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true, 
        trim: true, 
        maxlength: 100 
    }, // e.g. 'Ward 23 Neighbourhood Watch'
    description: { 
        type: String, 
        trim: true, 
        maxlength: 500
     },
    boundary: {
        type : polygonSchema,
        required: true, 
    }, // GeoJSON polygon, [lng, lat]
    province: {
        type: String,
        enum: [PROVINCES],
        required: [true, 'province is required']
    },
    type: { 
        type: String, 
        enum: ['cpf', 'neighbourhood_watch', 'estate', 'suburb'], 
        required: true 
    },
        adminUser: [{ 
        type: mongoose.SchemaTypes.ObjectId, 
        ref: 'User' 
    }], // admin users who verify alerts here
        isPublic: { // private zones need approval to follow
            type: Boolean, 
            default: true 
        }, 
        approvedUsers: [{// used only when isPublic = false
             type: mongoose.SchemaTypes.ObjectId, 
             ref: 'User' 
            }], 
        isActive: { type: Boolean, default: true },
}, {timestamps: true});

export default mongoose.model('Zone', zoneSchema)