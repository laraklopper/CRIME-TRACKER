const mongoose = require('mongoose');
const { PROVINCES } = require('./userUtil');
const SEVERITIES = ['low', 'medium', 'high', 'critical']; // ordered low → high
const ALERT_STATUSES = ['pending', 'verified', 'resolved', 'dismissed'];
const ALERT_LIVE_DAYS = 7; // days an alert stays on the live feed
const MAX_MEDIA = 5; // photos per alert
const MAX_MEDIA_BYTES = 5 * 1024 * 1024; // 5MB per photo
// Categories created the first time GET /alerts/categories finds the collection empty
const DEFAULT_CATEGORIES = [
  { name: 'Burglary', defaultSeverity: 'high', sortOrder: 1 },
  { name: 'Theft', defaultSeverity: 'medium', sortOrder: 2 },
  { name: 'Armed robbery', defaultSeverity: 'critical', sortOrder: 3 },
  { name: 'Vehicle crime', defaultSeverity: 'medium', sortOrder: 4 },
  { name: 'Assault', defaultSeverity: 'high', sortOrder: 5 },
  { name: 'Vandalism', defaultSeverity: 'low', sortOrder: 6 },
  { name: 'Suspicious activity', defaultSeverity: 'low', sortOrder: 7 },
  { name: 'Other', defaultSeverity: 'medium', sortOrder: 99 },
];
const isLngLat = ([lng, lat] = []) =>
  lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90; // valid world coordinates

// GeoJSON Point — coordinates are [longitude, latitude]
const pointSchema = new mongoose.Schema({
    type: { 
        type: String, 
        enum: ['Point'], 
        default: 'Point' 
    },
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
)

// GeoJSON Polygon — array of rings; first ring is the outer boundary
const polygonSchema = new mongoose.Schema(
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
  { _id: false }// no _id on the sub-document
)

const addressSchema = new mongoose.Schema({
  // Field for Street address
        streetAddress :{
            type: String,
            trim: true,
            required: [true, 'Street address is required'],
            minlength: [2, 'Address line 1 must be at least 2 characters long'],
            maxlength: [100, 'Address line 1 cannot exceed 100 characters'],
        },
        //Field for Complex/building/floor/etc. (optional)
        line2:{
            type: String,
            trim: true,
            minlength: [2, 'Line 2 must be at least 2 characters long'],
            maxlength: [100, 'Line 2 cannot exceed 100 characters'],
        },
        //Field for city or town
        city:{
            type: String,
            required: [true, 'City or town name is required'],
            trim: true,
            minlength: [2, 'City or town name must be at least 2 characters long'],
            maxlength: [50, 'City or town name cannot exceed 50 characters']
        },
        //Field for province or region
        province:{
            type: String,
            required: [true, 'Province is required'],
            enum: PROVINCES,
        },
},
{ _id: false }// no _id on the sub-document
)

module.exports = {
  SEVERITIES,
  ALERT_STATUSES,
  ALERT_LIVE_DAYS,
  MAX_MEDIA,
  MAX_MEDIA_BYTES,
  DEFAULT_CATEGORIES,
  isLngLat,
  pointSchema,
  polygonSchema,
  addressSchema,
}