const mongoose = require('mongoose');
const SEVERITIES = ['low', 'medium', 'high', 'critical']; // ordered low → high
const ALERT_STATUSES = ['pending', 'verified', 'resolved', 'dismissed'];
const ALERT_LIVE_DAYS = 7; // days an alert stays on the live feed
const MAX_MEDIA = 5; // photos per alert
const MAX_MEDIA_BYTES = 5 * 1024 * 1024; // 5MB per photo
const ZONE_TYPES = ['Estate', 'Suburb', 'Rural', 'Other']// Must match ZONE_TYPES in client/src/util/alertUtil.js

// One day in milliseconds (used to calculate the expiry date)
const DAY_MS = 24 * 60 * 60 * 1000;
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

    

module.exports = {
  SEVERITIES,
  ALERT_STATUSES,
  ALERT_LIVE_DAYS,
  MAX_MEDIA,
  MAX_MEDIA_BYTES,
  DAY_MS,
  ZONE_TYPES,
  isLngLat,
  pointSchema,
  polygonSchema
}