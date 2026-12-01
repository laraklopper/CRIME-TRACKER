const mongoose = require('mongoose');

const toSlug = (s) => 
    s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); // "Armed robbery" → "armed-robbery"

const categorySchema = new mongoose.Schema({
    
})