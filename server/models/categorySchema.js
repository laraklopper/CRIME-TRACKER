//categorySchema.js
const mongoose = require('mongoose');
const { SEVERITIES } = require('../util/schemaUtil');

const toSlug = (s) => 
    s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); // "Armed robbery" → "armed-robbery"

const categorySchema = new mongoose.Schema({
     name: { 
        type: String, 
        required: true, 
        unique: true, 
        trim: true, 
        maxlength: 60 
    },
     slug: { // set from name if empty
        type: String, 
        unique: true, 
        lowercase: true, 
        trim: true 
    }, 
     icon:{
        type: String,
        trim: true,
     },
     defaultSeverity:{
        type: String,
        enum: SEVERITIES,
        default: 'medium',
        required: true
     },
     isActive: {
        type:Boolean,
        default: true,
        required: true,
     },
     sortOrder: {
        type: Number,
        default: 0
     }
}, {timestamps: true})

categorySchema.pre('validate', function () {
  if (!this.slug && this.name) this.slug = toSlug(this.name);
});

categorySchema.statics.toSlug = toSlug; // Category.toSlug('Armed robbery') → 'armed-robbery' (used by alertRoutes.js)
 
module.exports = mongoose.model('Category', categorySchema);