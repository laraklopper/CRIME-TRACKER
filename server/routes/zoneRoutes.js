/*zoneRoutes.js
mounted at /zones by app.js
- GET : zones/fetchZones - fetch zones (admin: every zone, other users: active public zones)
- GET : zones/managerOptions?city=<city> - users living in the city/town who can manage a zone (admin only, used by AddZoneForm.js)
- POST : zones/addZone - add a new zone (admin only, used by AlertZones.js)
*/
const express = require('express');
const mongoose = require('mongoose');
// IMPORT SCHEMAS:
const Zone = require('../models/zoneSchema')
const User = require('../models/userSchema')
const { ZONE_TYPES } = require('../models/zoneSchema')
// IMPORT MIDDLEWARE
const { checkJwtToken, requireAdmin, generalRateLimiter } = require('./middleware')
const router = express.Router()// Create a new router object using Express

// Helper to read a trimmed string from the request body (blocks objects such as { $gt: '' })
const readString = (value) => (typeof value === 'string' ? value.trim() : '');

// Helper to escape regex special characters so user input is matched literally
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Helper to build a case-insensitive, exact-match regex for a city/town or zone name
const exactMatch = (value) => new RegExp(`^${escapeRegex(value)}$`, 'i');

/*──────────────────────────── GET ROUTES ─────────────────────────────────────
   GET: READ — Used to fetch information from the database
────────────────────────────────────────────────────────────────────────────────*/
/* GET /zones/fetchZones
Admins get every zone. Other users only get active, public zones.
zoneManager and addedBy are populated with the username*/
router.get('/fetchZones', checkJwtToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('admin ban');
        if (!user) {
            console.error('[ERROR: zoneRoutes.js, GET /fetchZones] User not found');
            return res.status(404).json({ success: false, message: 'User not found.' });
        }
        const isAdmin = user.admin === true && !user.isCurrentlyBanned;
        const filter = isAdmin ? {} : { isActive: true, 'zoneDetails.isPublic': true };

        const zones = await Zone.find(filter)
            .sort({ 'zoneDetails.city': 1, zoneName: 1 })
            .populate('zoneManager', 'username')
            .populate('addedBy', 'username')
            .lean();

        console.log(`[SUCCESS: zoneRoutes.js, GET /fetchZones] Returned ${zones.length} zones`);
        return res.status(200).json({ success: true, zones });
    } catch (error) {
        console.error('[ERROR: zoneRoutes.js, GET /fetchZones]', error.message);
        return res.status(500).json({ success: false, message: 'Error fetching zones.' });
    }
})

/* GET /zones/managerOptions?city=<city>  (admin only, used by AddZoneForm.js)
Returns { success, users: [{ _id, username }] } for users who are not banned and whose
address.city matches the city/town (case-insensitive)*/
router.get('/managerOptions', checkJwtToken, requireAdmin, async (req, res) => {
    try {
        const city = readString(req.query.city);
        if (city.length < 2) {
            return res.status(200).json({ success: true, users: [] });// Not enough input to search yet
        }
        const users = await User.find({ 'address.city': exactMatch(city) })
            .select('username ban')
            .sort({ username: 1 });
        const list = users
            .filter((u) => !u.isCurrentlyBanned)
            .map((u) => ({ _id: u._id, username: u.username }));
        return res.status(200).json({ success: true, users: list });
    } catch (error) {
        console.error('[ERROR: zoneRoutes.js, GET /managerOptions]', error.message);
        return res.status(500).json({ success: false, message: 'Error fetching zone managers.' });
    }
})

/*──────────────────────────── POST ROUTES ────────────────────────────────────
   POST: CREATE — Used to add new information to the database
────────────────────────────────────────────────────────────────────────────────*/
/* POST /zones/addZone  (admin only)
Body (JSON): { zoneName, zoneDetails: { zoneType, description, isPublic, city }, zoneManager, isActive }
- addedBy is taken from the JWT, never from the body
- zoneManager is optional. If given, it must be a user (not banned) who lives in zoneDetails.city
- A zone name can only be used once per city/town (case-insensitive)*/
router.post('/addZone', generalRateLimiter, checkJwtToken, requireAdmin, async (req, res) => {
    try {
        const body = req.body || {};
        const details = (body.zoneDetails && typeof body.zoneDetails === 'object') ? body.zoneDetails : {};
        const zoneName = readString(body.zoneName).replace(/\s+/g, ' ');
        const zoneType = readString(details.zoneType);
        const description = readString(details.description);
        const city = readString(details.city).replace(/\s+/g, ' ');
        const zoneManager = readString(body.zoneManager);
        const isPublic = details.isPublic !== false;// default true
        const isActive = body.isActive !== false;// default true

        //=====VALIDATION=====
        let validationError = null;
        if (!zoneName) validationError = 'Zone name is required.';
        else if (!ZONE_TYPES.includes(zoneType)) validationError = 'Please select a valid zone type.';
        else if (!city) validationError = 'City or town is required.';
        else if (zoneManager && !mongoose.isValidObjectId(zoneManager)) validationError = 'Please select a valid zone manager.';

        if (validationError) {
            console.error('[ERROR: zoneRoutes.js, POST /addZone]', validationError);
            return res.status(400).json({ success: false, message: validationError });
        }

        // Check that the zone manager exists, is not banned and lives in the zone's city/town
        if (zoneManager) {
            const manager = await User.findById(zoneManager).select('address.city ban');
            if (!manager || manager.isCurrentlyBanned) {
                return res.status(400).json({ success: false, message: 'Please select a valid zone manager.' });
            }
            if (!exactMatch(city).test(manager.address?.city || '')) {
                return res.status(400).json({ success: false, message: 'The zone manager must live in the zone city or town.' });
            }
        }

        // Block duplicate zone names in the same city/town
        const duplicate = await Zone.exists({ zoneName: exactMatch(zoneName), 'zoneDetails.city': exactMatch(city) });
        if (duplicate) {
            console.error('[ERROR: zoneRoutes.js, POST /addZone] Duplicate zone');
            return res.status(409).json({ success: false, message: `A zone named ${zoneName} already exists in ${city}.` });
        }

        const zone = await Zone.create({
            zoneName,
            zoneDetails: {
                zoneType,
                description: description || undefined,
                isPublic,
                city,
            },
            zoneManager: zoneManager || undefined,
            isActive,
            addedBy: req.user.userId,
        });

        await zone.populate([
            { path: 'zoneManager', select: 'username' },
            { path: 'addedBy', select: 'username' },
        ]);
        console.log(`[SUCCESS: zoneRoutes.js, POST /addZone] Zone ${zone._id} added by ${req.user.username}`);
        return res.status(201).json({ success: true, message: 'New zone successfully added.', zone });
    } catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
            const message = Object.values(error.errors).map((e) => e.message).join(' ');
            console.error('[ERROR: zoneRoutes.js, POST /addZone] Validation:', message);
            return res.status(400).json({ success: false, message });
        }
        console.error('[ERROR: zoneRoutes.js, POST /addZone]', error.message);
        return res.status(500).json({ success: false, message: 'Error adding zone.' });
    }
})

module.exports = router;
