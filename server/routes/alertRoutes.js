/*alertRoutes.js
mounted at /alerts by app.js
- GET : alerts/categories - fetch all active alert categories (used by ReportForm.js)
- GET : alerts/categories/all - fetch every category, active and inactive (admin only, used by CategoryManager.js)
- PATCH : alerts/categories/:id/active - activate/deactivate a category (admin only)
- GET : alerts/fetchPending?page&limit - fetch unverified alerts (admin only, used by ManageAlerts.js)
- GET : alerts/fetchVerified?page&limit - fetch verified alerts (used by Alerts.js)
  (fetchPending / fetchVerified also accept &category=<id>&severity=<severity> from FilterAlerts.js)
- GET : alerts/notifications - new verified alerts in the user's city (+ pending alerts / new categories for admins, used by Notifications.js)
- GET : alerts/export?format=csv|xlsx&status&category&severity - download filtered alerts (admin only, used by ExportAlerts.js)
- POST : alerts/report - add a new alert/report an alert
- PATCH : alerts/verify/:id - admin verification to verify an alert
- PATCH : alerts/confirm/:id - a user confirms a verified alert (once per user, not their own)
- PATCH : alerts/unconfirm/:id - a user removes their own confirmation from an alert
- DELETE : alerts/delete/:id - delete an alert (admin only)
Automatic rules (see docs/API_ENDPOINT_PLAN.md, 5.1. ROUTER NOTES):
- AUTOMATIC VERIFICATION: applied in POST /report based on the reporter's reputation and the severity
- AUTOMATIC ALERT REMOVAL: purgeExpiredAlerts(), run on a timer by startAutoDelete() (called from app.js)
*/
const express = require('express');
const path = require('path');
const fs = require('fs/promises');
const crypto = require('crypto');
const mongoose = require('mongoose');
const multer = require('multer');
const sharp = require('sharp');
const { stringify: stringifyCsv } = require('csv-stringify/sync');
const XLSX = require('xlsx');
// IMPORT SCHEMAS:
const Alert = require('../models/alertSchema')
const Category = require('../models/categorySchema')
const Zone = require('../models/zoneSchema')
const User = require('../models/userSchema')
// IMPORT MIDDLEWARE
const { checkJwtToken, requireAdmin, generalRateLimiter } = require('./middleware')
// IMPORT UTILITY FUNCTIONS
const { SEVERITIES, MAX_MEDIA, MAX_MEDIA_BYTES, DAY_MS, isLngLat } = require('../util/schemaUtil')
const { seedList: categorySeedList } = require('../seedData/categories')
const { REPUTATION } = require('../util/userUtil')
const router = express.Router()// Create a new router object using Express

/*Helper to add (or subtract) reputation points for a user.
- Reputation never drops below 0 (the floor is applied in the same atomic update)
- extraSet: optional extra pipeline $set fields (e.g. rejectedAlerts)
- Errors are logged but not thrown, so a failed reputation update
  does not fail the alert action that triggered it.
Points are never reversed when an alert is deleted*/
const changeReputation = async (userId, amount, reason, extraSet = {}) => {
    if (!userId || !amount) return;
    try {
        await User.updateOne(
            { _id: userId },
            [{
                $set: {
                    ...extraSet,
                    reputation: { $max: [0, { $add: [{ $ifNull: ['$reputation', 0] }, amount] }] },
                },
            }],
            { updatePipeline: true }// Mongoose 9 requires this to allow an update pipeline
        );
    } catch (error) {
        console.error(`[ERROR: alertRoutes.js, changeReputation] ${reason}:`, error.message);
    }
};

// Folder where processed alert photos are saved (served by app.js at /uploads)
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'alerts');

// Remove an alert's photo files (path.basename stops a stored url from pointing outside UPLOAD_DIR)
const deleteAlertMedia = (alert) => Promise.all((alert.media || []).map((m) =>
    fs.unlink(path.join(UPLOAD_DIR, path.basename(m.url))).catch(() => {})
));

/*Delete alerts that are older than AUTO_DELETE_DAYS for their status and severity, plus their photos.
Auto deleted alerts are not counted as rejected, so the reporter's reputation is not changed.
Returns the number of alerts deleted (errors are logged, not thrown)*/
const purgeExpiredAlerts = async () => {
    try {
        const now = Date.now();
        const conditions = Object.entries(AUTO_DELETE_DAYS).flatMap(([status, daysBySeverity]) =>
            Object.entries(daysBySeverity).map(([severity, days]) => ({
                'alertVerification.status': status,
                severity,
                createdAt: { $lt: new Date(now - days * DAY_MS) },
            }))
        );
        const expired = await Alert.find({ $or: conditions }).select('media');
        if (!expired.length) return 0;
        await Alert.deleteMany({ _id: { $in: expired.map((a) => a._id) } });
        await Promise.all(expired.map(deleteAlertMedia));
        console.info(`[INFO: alertRoutes.js, purgeExpiredAlerts] ${expired.length} expired alert(s) deleted`);
        return expired.length;
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, purgeExpiredAlerts]', error.message);
        return 0;
    }
};

/*AUTOMATIC VERIFICATION: minimum reporter reputation needed per severity.
'critical' is not listed, so critical alerts are never automatically verified*/
const AUTO_VERIFY_REPUTATION = Object.freeze({ low: 50, medium: 50, high: 75 });

/*AUTOMATIC ALERT REMOVAL: days after the alert was reported (createdAt) before it is deleted.
'critical' is not listed, so critical alerts are never automatically deleted*/
const AUTO_DELETE_DAYS = Object.freeze({
    pending: { low: 30, medium: 30, high: 60 },// unverified alerts
    verified: { low: 60, medium: 60, high: 90 },
});
const AUTO_DELETE_INTERVAL_MS = 6 * 60 * 60 * 1000;// Check for expired alerts every 6 hours
// Run purgeExpiredAlerts now and then every AUTO_DELETE_INTERVAL_MS (call once the DB is connected)
let autoDeleteTimer = null;
const startAutoDelete = () => {
    if (autoDeleteTimer) return;// Only start one timer
    purgeExpiredAlerts();
    autoDeleteTimer = setInterval(purgeExpiredAlerts, AUTO_DELETE_INTERVAL_MS);
    autoDeleteTimer.unref();// Do not keep the process alive just for this timer
};
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/*Multer keeps the uploaded files in memory so sharp can strip
EXIF data (e.g. GPS location of the reporter's phone) before anything is saved to disk*/
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_MEDIA_BYTES, files: MAX_MEDIA },
    fileFilter: (req, file, cb) => {
        if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) return cb(null, true);
        cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', file.fieldname));
    },
});

// Wrap multer so its errors are returned as JSON 400 responses
const uploadMedia = (req, res, next) => {
    upload.array('media', MAX_MEDIA)(req, res, (error) => {
        if (!error) return next();
        let message = 'Invalid media upload.';
        if (error.code === 'LIMIT_FILE_SIZE') message = `Each photo must be smaller than ${MAX_MEDIA_BYTES / (1024 * 1024)}MB.`;
        else if (error.code === 'LIMIT_FILE_COUNT') message = `A maximum of ${MAX_MEDIA} photos can be uploaded.`;
        else if (error.code === 'LIMIT_UNEXPECTED_FILE') message = 'Only JPEG, PNG or WEBP images can be uploaded.';
        console.error('[ERROR: alertRoutes.js, uploadMedia]', error.message);
        return res.status(400).json({ success: false, message });
    });
};

// Helper to read a trimmed string from the request body (blocks objects such as { $gt: '' })
const readString = (value) => (typeof value === 'string' ? value.trim() : '');

const OTHER_CATEGORY_SLUG = 'other';// Slug of the 'Other' category in seedData/categories.js
const MAX_CATEGORY_NAME = 60;// Must match name maxlength in models/categorySchema.js

const MAX_PAGE_SIZE = 50;// Must match the largest PAGE_SIZES option in client/src/components/AlertVerification.js
const DEFAULT_PAGE_SIZE = 10;

// Helper to read ?page and ?limit from the query string (page >= 1, 1 <= limit <= MAX_PAGE_SIZE)
const readPaging = (query) => {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(query.limit, 10) || DEFAULT_PAGE_SIZE));
    return { page, limit };
};

/*Helper to read the optional ?category and ?severity filters from the query string (FilterAlerts.js).
Invalid values are ignored, so only a valid ObjectId / SEVERITIES value is added to the Mongo filter*/
const readFilters = (query) => {
    const filters = {};
    const category = readString(query.category);
    const severity = readString(query.severity);
    if (category && mongoose.isValidObjectId(category)) filters.category = category;
    if (SEVERITIES.includes(severity)) filters.severity = severity;
    return filters;
};

/*Helper to fetch one page of alerts with the given filter.
Returns { alerts, page, totalPages, total } with each alert passed through toPublicJSON(viewer)*/
const fetchAlertPage = async (filter, { page, limit }, viewer) => {
    const total = await Alert.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const currentPage = Math.min(page, totalPages);// Stay on the last page if the requested page no longer exists
    const alerts = await Alert.find(filter)
        .sort({ createdAt: -1 })// Newest first
        .skip((currentPage - 1) * limit)
        .limit(limit)
        .populate('category', 'name slug icon')
        .populate('reportedBy', 'username')
        .populate('alertVerification.verifiedBy', 'username');
    return {
        alerts: alerts.map((alert) => alert.toPublicJSON(viewer)),
        page: currentPage,
        totalPages,
        total,
    };
};

// Middleware to return 400 if :id is not a valid ObjectId
const checkAlertId = (req, res, next) => {
    // Conditional rendering to check if the alertId is valid
    if (!mongoose.isValidObjectId(req.params.id)) {
        console.error('[ERROR: alertRoutes.js] Invalid alert id');
        return res.status(400).json({ success: false, message: 'Invalid alert id.' });
    }
    next();
};

/*──────────────────────────── GET ROUTES ─────────────────────────────────────
   GET: READ — Used to fetch information from the database
────────────────────────────────────────────────────────────────────────────────*/
/* GET /alerts/categories
Returns the active categories for the ReportForm.js select.
If no categories exist yet, the seedList from seedData/categories.js is created first*/
router.get('/categories', checkJwtToken, async (req, res) => {
    try {
        if (await Category.countDocuments() === 0) {
            await Category.create(categorySeedList);// create() runs the slug hook for each category
            console.info('[INFO: alertRoutes.js, GET /categories] Default categories created');
        }
        const categories = await Category.find({ isActive: true })
            .select('name slug icon defaultSeverity')
            .sort({ sortOrder: 1, name: 1 });
        return res.status(200).json({ success: true, categories });
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, GET /categories]', error.message);
        return res.status(500).json({ success: false, message: 'Error fetching categories.' });
    }
})

/* GET /alerts/categories/all  (admin only)
Returns every category (inactive first so new 'Other' suggestions are easy to find)
with alertCount = number of alerts linked to it*/
router.get('/categories/all', checkJwtToken, requireAdmin, async (req, res) => {
    try {
        const [categories, counts] = await Promise.all([
            Category.find()
                .select('name slug icon defaultSeverity isActive sortOrder createdAt')
                .sort({ isActive: 1, sortOrder: 1, name: 1 })
                .lean(),
            Alert.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
        ]);
        const countById = new Map(counts.map((c) => [String(c._id), c.count]));
        return res.status(200).json({
            success: true,
            categories: categories.map((c) => ({ ...c, alertCount: countById.get(String(c._id)) || 0 })),
        });
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, GET /categories/all]', error.message);
        return res.status(500).json({ success: false, message: 'Error fetching categories.' });
    }
})

/* GET /alerts/fetchPending?page=1&limit=10[&category=<id>][&severity=<severity>]  (admin only)
Returns the unverified (pending) alerts for ManageAlerts.js.
Admins can see the reporter even on anonymous alerts*/
router.get('/fetchPending', checkJwtToken, requireAdmin, async (req, res) => {
    try {
        const filter = { ...readFilters(req.query), 'alertVerification.status': 'pending' };
        const result = await fetchAlertPage(filter, readPaging(req.query), req.user);
        return res.status(200).json({ success: true, ...result });
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, GET /fetchPending]', error.message);
        return res.status(500).json({ success: false, message: 'Error fetching unverified alerts.' });
    }
})

/* GET /alerts/fetchVerified?page=1&limit=10[&category=<id>][&severity=<severity>]
Returns the verified alerts for Alerts.js.
Anonymous alerts have reportedBy removed by toPublicJSON (unless the viewer is admin or the reporter)*/
router.get('/fetchVerified', checkJwtToken, async (req, res) => {
    try {
        const filter = { ...readFilters(req.query), 'alertVerification.status': 'verified' };
        const result = await fetchAlertPage(filter, readPaging(req.query), req.user);
        return res.status(200).json({ success: true, ...result });
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, GET /fetchVerified]', error.message);
        return res.status(500).json({ success: false, message: 'Error fetching verified alerts.' });
    }
})

const NOTIFY_ALERT_DAYS = 7;// Verified alerts newer than this are shown as new alerts on Notifications.js
const NOTIFY_CATEGORY_DAYS = 30;// Inactive categories newer than this are shown to admins as new categories
const MAX_NOTIFY_ALERTS = 10;// Most city alerts listed on Notifications.js (cityAlertCount has the full count)

// Escape a string so it can be used as a literal inside a RegExp (e.g. a city name with '.' or '(')
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* GET /alerts/notifications  (any logged in user, used by Notifications.js)
Returns { success, city, cityAlerts, cityAlertCount, admin } where:
- cityAlerts: up to MAX_NOTIFY_ALERTS alerts verified in the last NOTIFY_ALERT_DAYS whose address
  mentions the user's city (alerts have no city field, so the readable address is matched).
  The user's own alerts are left out. cityAlertCount is the total number that matched.
- admin: null for non-admin users, otherwise
  { pendingAlerts: number of unverified alerts, newCategories: inactive categories added in the
    last NOTIFY_CATEGORY_DAYS (e.g. from IF OTHER on POST /report) that are waiting for review }*/
router.get('/notifications', checkJwtToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('admin ban address.city');
        if (!user) {
            console.error('[ERROR: alertRoutes.js, GET /notifications] User not found');
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        const city = (user.address?.city || '').trim();
        let cityAlerts = [];
        let cityAlertCount = 0;
        if (city) {
            const filter = {
                'alertVerification.status': 'verified',
                'alertVerification.date': { $gte: new Date(Date.now() - NOTIFY_ALERT_DAYS * DAY_MS) },
                reportedBy: { $ne: user._id },
                address: { $regex: escapeRegex(city), $options: 'i' },
            };
            [cityAlerts, cityAlertCount] = await Promise.all([
                Alert.find(filter)
                    .select('title severity address alertDate alertVerification.date category')
                    .sort({ 'alertVerification.date': -1 })// Newest first
                    .limit(MAX_NOTIFY_ALERTS)
                    .populate('category', 'name')
                    .lean(),
                Alert.countDocuments(filter),
            ]);
        }

        let admin = null;
        if (user.admin === true && !user.isCurrentlyBanned) {
            const [pendingAlerts, newCategories] = await Promise.all([
                Alert.countDocuments({ 'alertVerification.status': 'pending' }),
                Category.find({
                    isActive: false,
                    createdAt: { $gte: new Date(Date.now() - NOTIFY_CATEGORY_DAYS * DAY_MS) },
                })
                    .select('name createdAt')
                    .sort({ createdAt: -1 })
                    .lean(),
            ]);
            admin = { pendingAlerts, newCategories };
        }

        return res.status(200).json({ success: true, city, cityAlerts, cityAlertCount, admin });
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, GET /notifications]', error.message);
        return res.status(500).json({ success: false, message: 'Error fetching notifications.' });
    }
})

const EXPORT_FORMATS = ['csv', 'xlsx'];// Must match the options in client/src/components/ExportAlerts.js
const EXPORT_STATUSES = ['verified', 'pending'];
const MAX_EXPORT_ROWS = 5000;// Stops one export from loading the whole collection into memory

// Format a date as 'YYYY-MM-DD HH:mm' (UTC) for the export, or '' if missing
const exportDate = (d) => (d ? new Date(d).toISOString().slice(0, 16).replace('T', ' ') : '');

/*Stop spreadsheet formula injection: Excel/Sheets run cells that start with = + - @ (or tab/CR)
as formulas, so a user typed title like '=HYPERLINK(...)' is prefixed with ' and shown as text*/
const safeCell = (value) => {
    if (typeof value !== 'string') return value;
    return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
};

// One spreadsheet row per alert (admin export, so the reporter is shown even on anonymous alerts)
const toExportRow = (alert) => {
    const [lng, lat] = alert.location?.coordinates || [];
    const row = {
        'Title': alert.title,
        'Description': alert.description,
        'Category': alert.category?.name || '',
        'Severity': alert.severity,
        'Address': alert.address || '',
        'Latitude': lat ?? '',
        'Longitude': lng ?? '',
        'Incident Date': exportDate(alert.alertDate),
        'Reported By': alert.reportedBy?.username || '',
        'Anonymous': alert.isAnonymous ? 'Yes' : 'No',
        'Date Reported': exportDate(alert.createdAt),
        'Status': alert.alertVerification?.status || '',
        'Verified By': alert.alertVerification?.verifiedBy?.username
            || (alert.alertVerification?.status === 'verified' ? 'Automatic' : ''),
        'Verified On': exportDate(alert.alertVerification?.date),
        'Confirmations': alert.confirmationCount || 0,
        'Photos': (alert.media || []).length,
    };
    return Object.fromEntries(Object.entries(row).map(([key, value]) => [key, safeCell(value)]));
};

/* GET /alerts/export?format=csv|xlsx[&status=verified|pending][&category=<id>][&severity=<severity>]  (admin only)
Downloads the alerts that match the same filters as the alerts table (FilterAlerts.js), newest first.
Used by ExportAlerts.js. Capped at MAX_EXPORT_ROWS alerts*/
router.get('/export', checkJwtToken, requireAdmin, async (req, res) => {
    try {
        const format = readString(req.query.format).toLowerCase();
        const status = readString(req.query.status) || 'verified';
        if (!EXPORT_FORMATS.includes(format)) {
            return res.status(400).json({ success: false, message: 'Please select a valid export format (CSV or Excel).' });
        }
        if (!EXPORT_STATUSES.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid alert status.' });
        }
        const filter = { ...readFilters(req.query), 'alertVerification.status': status };
        const alerts = await Alert.find(filter)
            .sort({ createdAt: -1 })
            .limit(MAX_EXPORT_ROWS)
            .populate('category', 'name')
            .populate('reportedBy', 'username')
            .populate('alertVerification.verifiedBy', 'username')
            .lean();
        if (!alerts.length) {
            return res.status(404).json({ success: false, message: 'No alerts match the selected filters.' });
        }
        const rows = alerts.map(toExportRow);
        const fileName = `${status}-alerts-${new Date().toISOString().slice(0, 10)}.${format}`;

        let body;
        if (format === 'csv') {
            // BOM so Excel opens the UTF-8 CSV with the correct characters
            body = '﻿' + stringifyCsv(rows, { header: true });
            res.type('text/csv; charset=utf-8');
        } else {
            const sheet = XLSX.utils.json_to_sheet(rows);
            const book = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(book, sheet, 'Alerts');
            body = XLSX.write(book, { type: 'buffer', bookType: 'xlsx' });
            res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        }
        res.set({
            'Content-Disposition': `attachment; filename="${fileName}"`,
            'Access-Control-Expose-Headers': 'Content-Disposition',// Let the client read the file name
            'Cache-Control': 'no-store',
        });
        console.log(`[SUCCESS: alertRoutes.js, GET /export] ${alerts.length} ${status} alert(s) exported as ${format} by ${req.user.username}`);
        return res.status(200).send(body);
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, GET /export]', error.message);
        return res.status(500).json({ success: false, message: 'Error exporting alerts.' });
    }
})

/*──────────────────────────── POST ROUTES ────────────────────────────────────
   POST: CREATE — Used to add new information to the database
────────────────────────────────────────────────────────────────────────────────*/
/* POST /alerts/report  (multipart/form-data)
Fields: title, description, category (Category _id), otherCategory (required when category is 'Other'), severity,
        latitude, longitude, address (optional), city (city/town, required), zone (Zone _id, optional),
        date (YYYY-MM-DD), anonymous ('true'/'false'), media (0-5 image files)
- zone: must be an active zone in the same city/town as the alert
- checkJwtToken: user must be logged in. reportedBy is taken from the JWT, never from the body.
- otherCategory: matched to an existing category by slug, or added as a new inactive category
  (hidden from the CATEGORY select until an admin sets isActive) and linked to the alert.
- New alerts are saved with alertVerification.status 'pending' until an admin verifies them,
  unless the reporter's reputation meets AUTO_VERIFY_REPUTATION for the severity (AUTOMATIC VERIFICATION).
  Auto verified alerts have no verifiedBy and do not earn the ALERT_VERIFIED reputation.*/
router.post('/report', generalRateLimiter, checkJwtToken, uploadMedia, async (req, res) => {
    const savedFiles = [];// Paths written to disk, removed again if the save fails
    try {
        const body = req.body || {};
        const title = readString(body.title);
        const description = readString(body.description);
        const category = readString(body.category);
        const otherCategory = readString(body.otherCategory).replace(/\s+/g, ' ');// Collapse repeated spaces
        const severity = readString(body.severity);
        const address = readString(body.address);
        const city = readString(body.city).replace(/\s+/g, ' ');// Collapse repeated spaces
        const zone = readString(body.zone);
        const latitude = Number(body.latitude);
        const longitude = Number(body.longitude);
        const alertDate = new Date(readString(body.date));
        const isAnonymous = body.anonymous === 'true' || body.anonymous === true;

        //=====VALIDATION=====
        let validationError = null;
        if (!title) validationError = 'Title is required.';
        else if (!description) validationError = 'Description is required.';
        else if (!mongoose.isValidObjectId(category)) validationError = 'Please select a valid category.';
        else if (!SEVERITIES.includes(severity)) validationError = 'Please select a valid severity.';
        else if (!city) validationError = 'City or town is required.';
        else if (city.length < 2 || city.length > 50) validationError = 'City or town name must be between 2 and 50 characters.';
        else if (zone && !mongoose.isValidObjectId(zone)) validationError = 'Please select a valid zone.';
        else if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !isLngLat([longitude, latitude]))
            validationError = 'A valid latitude and longitude is required.';
        else if (Number.isNaN(alertDate.getTime())) validationError = 'A valid date is required.';
        else if (alertDate > new Date()) validationError = 'The date cannot be in the future.';

        if (validationError) {
            console.error('[ERROR: alertRoutes.js, POST /report]', validationError);
            return res.status(400).json({ success: false, message: validationError });
        }

        // Check that the category exists and is active
        const selectedCategory = await Category.findOne({ _id: category, isActive: true }).select('slug');
        if (!selectedCategory) {
            console.error('[ERROR: alertRoutes.js, POST /report] Category not found or inactive');
            return res.status(400).json({ success: false, message: 'Please select a valid category.' });
        }

        // Optional zone: must exist, be active and be in the same city/town (case-insensitive)
        if (zone) {
            const selectedZone = await Zone.findOne({ _id: zone, isActive: true }).select('zoneDetails.city').lean();
            if (!selectedZone) {
                console.error('[ERROR: alertRoutes.js, POST /report] Zone not found or inactive');
                return res.status(400).json({ success: false, message: 'Please select a valid zone.' });
            }
            if ((selectedZone.zoneDetails?.city || '').toLowerCase() !== city.toLowerCase()) {
                return res.status(400).json({ success: false, message: 'The selected zone is not in this city or town.' });
            }
        }

        // 'Other' needs the IF OTHER name (same limits as name in categorySchema.js)
        const isOther = selectedCategory.slug === OTHER_CATEGORY_SLUG;
        const otherSlug = isOther ? Category.toSlug(otherCategory) : '';
        if (isOther && !otherSlug) {
            return res.status(400).json({ success: false, message: 'Please specify the category in IF OTHER.' });
        }
        if (isOther && otherCategory.length > MAX_CATEGORY_NAME) {
            return res.status(400).json({ success: false, message: `IF OTHER cannot exceed ${MAX_CATEGORY_NAME} characters.` });
        }

        // Check that the reporting user still exists and is not banned
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }
        if (user.isCurrentlyBanned) {
            return res.status(403).json({ success: false, message: 'Banned users cannot report alerts.' });
        }

        // AUTOMATIC VERIFICATION: trusted reporters skip admin verification (never for critical alerts)
        const minReputation = AUTO_VERIFY_REPUTATION[severity];
        const autoVerified = minReputation !== undefined && (user.reputation || 0) >= minReputation;

        /*Process photos in memory: rotate from EXIF, resize, convert to JPEG.
        sharp drops all metadata (including GPS) unless told to keep it*/
        const processed = await Promise.all((req.files || []).map(async (file) => ({
            name: `${crypto.randomUUID()}.jpg`,
            buffer: await sharp(file.buffer)
                .rotate()
                .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
                .jpeg({ quality: 80 })
                .toBuffer(),
        })));

        /*Add the IF OTHER name to the categories, or reuse the category with the same slug
        (e.g. 'assault' links to the existing 'Assault'). New categories start inactive so
        free text from reports does not appear in everyone's select before an admin reviews it*/
        let alertCategory = selectedCategory._id;
        if (isOther) {
            const customCategory = await Category.findOneAndUpdate(
                { slug: otherSlug },
                { $setOnInsert: { name: otherCategory, slug: otherSlug, defaultSeverity: severity, isActive: false, sortOrder: 98 } },
                { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
            ).select('_id');
            alertCategory = customCategory._id;
        }

        const alert = new Alert({
            title,
            description,
            category: alertCategory,
            severity,
            location: { type: 'Point', coordinates: [longitude, latitude] },// GeoJSON is [lng, lat]
            address: address || undefined,
            city,
            zone: zone || undefined,
            alertDate,
            reportedBy: user._id,
            isAnonymous,
            media: processed.map((p) => ({ url: `/uploads/alerts/${p.name}`, type: 'image' })),
            alertVerification: autoVerified ? { status: 'verified', date: new Date() } : { status: 'pending' },
        });

        await alert.validate();// Validate before writing any files to disk

        // Conditional rendering
        if (processed.length) {
            await fs.mkdir(UPLOAD_DIR, { recursive: true });
            for (const p of processed) {
                const filePath = path.join(UPLOAD_DIR, p.name);
                await fs.writeFile(filePath, p.buffer);
                savedFiles.push(filePath);
            }
        }

        await alert.save();
        console.log(`[SUCCESS: alertRoutes.js, POST /report] Alert ${alert._id} reported by ${user.username}${autoVerified ? ' (auto verified)' : ''}`);
        return res.status(201).json({
            success: true,
            message: autoVerified
                ? 'New alert successfully added and automatically verified.'
                : 'New alert successfully added for admin verification.',
            alert: alert.toPublicJSON(req.user),
        });
    } catch (error) {
        // Remove any photos written before the error
        await Promise.all(savedFiles.map((f) => fs.unlink(f).catch(() => {})));

        if (error instanceof mongoose.Error.ValidationError) {
            const message = Object.values(error.errors).map((e) => e.message).join(' ');
            console.error('[ERROR: alertRoutes.js, POST /report] Validation:', message);
            return res.status(400).json({ success: false, message });
        }
        console.error('[ERROR: alertRoutes.js, POST /report]', error.message);
        return res.status(500).json({ success: false, message: 'Error adding alert.' });
    }
})

/*──────────────────────────── PATCH ROUTES ───────────────────────────────────
   PATCH: UPDATE — Used to partially update information in the database
────────────────────────────────────────────────────────────────────────────────*/
/* PATCH /alerts/verify/:id  (admin only)
Marks a pending alert as verified and records which admin verified it and when*/
router.patch('/verify/:id', generalRateLimiter, checkJwtToken, requireAdmin, checkAlertId, async (req, res) => {
    try {
        const alert = await Alert.findOneAndUpdate(
            { _id: req.params.id, 'alertVerification.status': 'pending' },// Only pending alerts can be verified
            {
                $set: {
                    'alertVerification.status': 'verified',
                    'alertVerification.verifiedBy': req.user.userId,
                    'alertVerification.date': new Date(),
                },
            },
            { new: true }
        );
        if (!alert) {
            const exists = await Alert.exists({ _id: req.params.id });
            return exists
                ? res.status(409).json({ success: false, message: 'This alert has already been verified.' })
                : res.status(404).json({ success: false, message: 'Alert not found.' });
        }
        // Reporter gains reputation for a verified alert
        await changeReputation(alert.reportedBy, REPUTATION.ALERT_VERIFIED, `verify ${alert._id}`);
        console.log(`[SUCCESS: alertRoutes.js, PATCH /verify] Alert ${alert._id} verified by ${req.user.username}`);
        return res.status(200).json({ success: true, message: 'Alert verified.', alert: alert.toPublicJSON(req.user) });
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, PATCH /verify]', error.message);
        return res.status(500).json({ success: false, message: 'Error verifying alert.' });
    }
})

/* PATCH /alerts/confirm/:id
A logged in user confirms a verified alert (e.g. they also witnessed it).
- Each user can confirm an alert once (userId is added to confirmedBy and confirmationCount goes up by 1)
- Reporters cannot confirm their own alert, and pending alerts cannot be confirmed
- The check and update run as one query, so double clicks cannot count twice*/
router.patch('/confirm/:id', generalRateLimiter, checkJwtToken, checkAlertId, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
        .select('ban');
        // Conditional rendering to check if user is found
        if (!user) {
            console.error('[ERROR: alertRoutes.js /confirm/:id ] User not found.');
            return res.status(404).json({ success: false, message: 'User not found.' });
        }
        // Conditional rendering to chech if user is currently banned
        if (user.isCurrentlyBanned) {
            console.error('[ERROR: alertRoutes.js /confirm/:id ]Banned users cannot confirm alerts.');
            return res.status(403).json({ success: false, message: 'Banned users cannot confirm alerts.' });
        }

        const alert = await Alert.findOneAndUpdate(//find and update the alert
            {
                _id: req.params.id,
                'alertVerification.status': 'verified',
                reportedBy: { $ne: user._id },
                confirmedBy: { $ne: user._id },
            },
            {
                $addToSet: { confirmedBy: user._id },
                $inc: { confirmationCount: 1 },
            },
            { new: true }
        ).select('confirmationCount reportedBy');

        // Conditional rendering
        if (!alert) {
            // Work out why nothing was updated
            const existing = await Alert.findById(req.params.id).select('alertVerification.status reportedBy confirmedBy');
            // Check if the alert was found
            if (!existing) {
                console.error('[ERROR: alertRoutes.js confirm/:id] Alert not found');              
                return res.status(404).json({ success: false, message: 'Alert not found.' });
            }
            // Check if the alert was verified
            if (existing.alertVerification?.status !== 'verified') {
                console.error('[ERROR: alertRoutes.js confirm/:id]: Only verified alerts can be confirmed.');
                return res.status(409).json({ success: false, message: 'Only verified alerts can be confirmed.' });
            }
            // Check if the user reported the alert
            if (String(existing.reportedBy) === String(user._id)) {
                console.error('[ERROR: alertRoutes.js confirm/:id] You cannot confirm your own alert.');
                return res.status(403).json({ success: false, message: 'You cannot confirm your own alert.' });
            }
            return res.status(409).json({ success: false, message: 'You have already confirmed this alert.' });
        }

        // Reporter gains reputation when another user confirms their alert
        await changeReputation(alert.reportedBy, REPUTATION.ALERT_CONFIRMED, `confirm ${alert._id}`);
        console.log(`[SUCCESS: alertRoutes.js, PATCH /confirm] Alert ${alert._id} confirmed by ${req.user.username}`);
        return res.status(200).json({
            success: true,
            message: 'Alert confirmed.',
            confirmationCount: alert.confirmationCount,
        });
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, PATCH /confirm]', error.message);
        return res.status(500).json({ success: false, message: 'Error confirming alert.' });
    }
})

/* PATCH /alerts/unconfirm/:id
A logged in user removes their own confirmation from an alert.
- userId is removed from confirmedBy and confirmationCount goes down by 1
- Only matches if the user has confirmed the alert, so the count cannot drop twice or below 0*/
router.patch('/unconfirm/:id', generalRateLimiter, checkJwtToken, checkAlertId, async (req, res) => {
    try {
        const userId = req.user.userId;
        // Conditional rendering to check if the userId is valid
        if (!mongoose.isValidObjectId(userId)) {
            console.error('[ERROR: alertRoutes.js, PATCH /unconfirm/:id]: Invalid user ');
            return res.status(401).json({ success: false, message: 'Invalid user.' });
        }

        const alert = await Alert.findOneAndUpdate(//Find alert and update
            { _id: req.params.id, confirmedBy: userId, confirmationCount: { $gt: 0 } },
            {
                $pull: { confirmedBy: userId },
                $inc: { confirmationCount: -1 },
            },
            { new: true }
        ).select('confirmationCount reportedBy');

        if (!alert) {
            const exists = await Alert.exists({ _id: req.params.id });
            return exists
                ? res.status(409).json({ success: false, message: 'You have not confirmed this alert.' })
                : res.status(404).json({ success: false, message: 'Alert not found.' });
        }

        // Undo the confirmation reputation so confirm/unconfirm cannot be repeated to inflate it
        await changeReputation(alert.reportedBy, -REPUTATION.ALERT_CONFIRMED, `unconfirm ${alert._id}`);
        console.log(`[SUCCESS: alertRoutes.js, PATCH /unconfirm] Confirmation removed from alert ${alert._id} by ${req.user.username}`);
        return res.status(200).json({
            success: true,
            message: 'Confirmation removed.',
            confirmationCount: alert.confirmationCount,
        });
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, PATCH /unconfirm]', error.message);
        return res.status(500).json({ success: false, message: 'Error removing confirmation.' });
    }
})

/* PATCH /alerts/categories/:id/active  (admin only)
Body (JSON): { isActive: true | false }
Active categories are shown in the ReportForm.js CATEGORY select.
'Other' cannot be deactivated because the IF OTHER field depends on it*/
router.patch('/categories/:id/active', generalRateLimiter, checkJwtToken, requireAdmin, async (req, res) => {
    try {
        // Conditional rendering to check if the category id is valid
        if (!mongoose.isValidObjectId(req.params.id)) {
            console.error('[ERROR: alertRoutes.js, PATCH /categories/active]: Invalid category id');
            return res.status(400).json({ success: false, message: 'Invalid category id.' });
        }
        const isActive = req.body?.isActive;
        // Conditional rendering
        if (typeof isActive !== 'boolean') {
            console.error('[ERROR: alertRoutes.js, PATCH /categories/active]: isActive must be true or false. ');
            return res.status(400).json({ success: false, message: 'isActive must be true or false.' });
        }
        const category = await Category.findById(req.params.id);
        if (!category) {
            console.error('[ERROR: alertRoutes.js, PATCH /categories/active]: Category not found');
            return res.status(404).json({ success: false, message: 'Category not found.' });
        }
        if (!isActive && category.slug === OTHER_CATEGORY_SLUG) {
            console.error('[ERROR: alertRoutes.js, PATCH /categories/active]: The Other category cannot be deactivated.');
            return res.status(400).json({ success: false, message: "The 'Other' category cannot be deactivated." });
        }
        category.isActive = isActive;
        await category.save();
        console.log(`[SUCCESS: alertRoutes.js, PATCH /categories/active] Category ${category.name} ${isActive ? 'activated' : 'deactivated'} by ${req.user.username}`);
        return res.status(200).json({
            success: true,
            message: `${category.name} ${isActive ? 'activated' : 'deactivated'}.`,
            category: { _id: category._id, name: category.name, isActive: category.isActive },
        });
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, PATCH /categories/active]', error.message);
        return res.status(500).json({ success: false, message: 'Error updating category.' });
    }
})

/*──────────────────────────── DELETE ROUTES ──────────────────────────────────
   DELETE: DELETE — Deletes a specific resource
────────────────────────────────────────────────────────────────────────────────*/
/* DELETE /alerts/delete/:id  (admin only)
Deletes the alert and removes its photos from uploads/alerts.
Deleting a pending (unverified) alert counts as rejecting it, so the reporter's
rejectedAlerts count goes up by 1 (shown on UsersList.js / UserPanal.js)*/
router.delete('/delete/:id', generalRateLimiter, checkJwtToken, requireAdmin, checkAlertId, async (req, res) => {
    try {
        const alert = await Alert.findByIdAndDelete(req.params.id);
        if (!alert) {
            return res.status(404).json({ success: false, message: 'Alert not found.' });
        }
        if (alert.alertVerification?.status === 'pending' && alert.reportedBy) {
            // Rejected alert: count it and remove reputation (floored at 0) in one update
            await changeReputation(alert.reportedBy, REPUTATION.ALERT_REJECTED, `reject ${alert._id}`, {
                rejectedAlerts: { $add: [{ $ifNull: ['$rejectedAlerts', 0] }, 1] },
            });
        }
        await deleteAlertMedia(alert);// Remove the photo files
        console.log(`[SUCCESS: alertRoutes.js, DELETE /delete] Alert ${alert._id} deleted by ${req.user.username}`);
        return res.status(200).json({ success: true, message: 'Alert deleted.' });
    } catch (error) {
        console.error('[ERROR: alertRoutes.js, DELETE /delete]', error.message);
        return res.status(500).json({ success: false, message: 'Error deleting alert.' });
    }
})

module.exports = router
module.exports.startAutoDelete = startAutoDelete// Started by app.js once the DB is connected
module.exports.purgeExpiredAlerts = purgeExpiredAlerts
