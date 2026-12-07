/*userRoutes.js
mounted at /users by app.js
-GET: /fetchUsers - fetch all users (admin only)
-GET: /currentUser - fetch the current logged-in user (requires a valid JWT token in the Authorization header)
- GET : /fetchUser/:id - fetch single user (admin only)
- GET: /consentList - fetch the details users consented to share with other users (any logged-in user)
-PATCH: /editProfile - update user information (curr ent user only, identified by the JWT)
-PATCH: /editPassword - edit user password (current user only, identified by the JWT)
- PATCH: /ban/:id - ban a user (admin only, default time 14 days)
- PATCH: /unban/:id - lift a user's ban (admin only)
- DELETE: /deleteUser/:id - delete a userProfile (current user only)
All routes require a valid JWT token in the Authorization header for user authorization, except for the auth/login and auth/register routes which are handled in authRoutes.js and do not require a <Bearer> header for user authorization.
*/
require('dotenv').config()
const express = require('express');
const router = express.Router()
const mongoose = require('mongoose');
const User = require('../models/userSchema')
const Alert = require('../models/alertSchema')
const {checkJwtToken, requireAdmin, checkPassword, passwordUpdateRateLimiter, generalRateLimiter} =require('./middleware')
const { preparePassword, passwordMatches } = require('../util/passwordUtil')

const DEFAULT_BAN_DAYS = 14;// Used when the admin does not choose a BANNED UNTIL date
const MAX_BAN_REASON = 300;// Must match ban.reason maxlength in models/userSchema.js

// Middleware to return 400 if :id is not a valid ObjectId
const checkUserId = (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: 'Invalid user id.' });
    }
    next();
};

/*Helper to count verified alerts per reporter.
Returns a Map of userId (string) -> number of verified alerts*/
const countVerifiedAlerts = async (userIds) => {
    const match = { 'alertVerification.status': 'verified' };
    if (userIds) match.reportedBy = { $in: userIds };
    const rows = await Alert.aggregate([
        { $match: match },
        { $group: { _id: '$reportedBy', count: { $sum: 1 } } },
    ]);
    return new Map(rows.map((r) => [String(r._id), r.count]));
};
/*──────────────────────────── GET ROUTES ─────────────────────────────────────
   GET: READ — Used to fetch information from the database
────────────────────────────────────────────────────────────────────────────────*/
router.get('/me', checkJwtToken, async (req, res) => {
    try {
        const userId = req.user.userId;// Set by generateToken in middleware.js
        const user = await User.findById(userId)

        if (!user) {
            console.error('[ERROR: userRoutes.js /me] : User not found with ID:', userId);//Log an error message in the console for debugging purposes
            return res.status(404).json({ error: 'User not found' }); 
        }

        console.log(`[RESPONSE: userRoutes]`, user);//Log a message in the console for debugging purposes
        return res.status(200).json(user); // Return the full user object (minus password) to the client
    } catch (error) {
        console.error('Error fetching current user:', error);//Log an error message in the console for debugging purposes
        res.status(500).json({// Send a 500 (Internal Server Error) status code with an error message
            success: false,//Success status
             error: 'An error occurred while fetching the current user' //JSON error message
            });
    }
})

/* GET /users/fetchUsers  (admin only, used by UsersList.js)
Returns the summary fields for every user (oldest first), plus verifiedAlerts:
the number of the user's alerts that were verified by an admin*/
router.get('/fetchUsers', checkJwtToken, requireAdmin, async (req, res) => {
    try {
        const users = await User.find()    // Fetch every user document in the collection
        .select('username contactDetails.email admin reputation rejectedAlerts ban createdAt')
        .sort({ createdAt: 1 })
        .exec();                       // Execute the query
        const verified = await countVerifiedAlerts();

        const list = users.map((user) => ({
            _id: user._id,
            username: user.username,
            email: user.contactDetails?.email || '',
            admin: user.admin === true,
            reputation: user.reputation || 0,
            verifiedAlerts: verified.get(String(user._id)) || 0,
            rejectedAlerts: user.rejectedAlerts || 0,
            isCurrentlyBanned: user.isCurrentlyBanned,
            createdAt: user.createdAt,
        }));

        console.log(`[SUCCESS: userRoutes.js, GET /fetchUsers] Returned ${list.length} users`);
        return res.status(200).json({ success: true, users: list }); // Return the array of user summaries to the client
    } catch (error) {
        console.error('[ERROR: userRoutes.js, GET /] Error fetching users:', error.message);// Log an error message in the console for debugging purposes
        return res.status(500).json({ message: 'Internal Server Error', error: error.message });// Return a 500 (Internal Server Error) status code with a message
    }
})

/* GET /users/consentList  (any logged-in user, used by UserConsentList.js)
Returns { success, users } for every user who consented to share at least one detail
(consentToShare). Each user only includes the details they consented to share, so data
without consent is never sent to the client:
{ _id, username, fullName?: { firstName, lastName }, contactDetails?: { email, contactNumber },
  address?: { streetAddress, line2, city, province }, residentialStatus? }*/
router.get('/consentList', generalRateLimiter, checkJwtToken, async (req, res) => {
    try {
        const users = await User.find({
            $or: CONSENT_FIELDS.map((field) => ({ [`consentToShare.${field}`]: true })),
        })
            .select('username fullName contactDetails address residentialStatus consentToShare')
            .sort({ username: 1 })
            .lean()// Plain objects: no virtuals, so only the fields picked below are sent
            .exec();

        const list = users.map((user) => {
            const consent = user.consentToShare || {};
            const shared = { _id: user._id, username: user.username };
            if (consent.fullName) {
                shared.fullName = {
                    firstName: user.fullName?.firstName || '',
                    lastName: user.fullName?.lastName || '',
                };
            }
            if (consent.contactDetails) {
                shared.contactDetails = {
                    email: user.contactDetails?.email || '',
                    contactNumber: user.contactDetails?.contactNumber || '',
                };
            }
            if (consent.address) {
                shared.address = {
                    streetAddress: user.address?.streetAddress || '',
                    line2: user.address?.line2 || '',
                    city: user.address?.city || '',
                    province: user.address?.province || '',
                };
            }
            if (consent.residentialStatus) shared.residentialStatus = user.residentialStatus || '';
            return shared;
        });

        console.log(`[SUCCESS: userRoutes.js, GET /consentList] Returned ${list.length} users`);
        return res.status(200).json({ success: true, users: list });
    } catch (error) {
        console.error('[ERROR: userRoutes.js, GET /consentList]', error.message);
        return res.status(500).json({ success: false, message: 'Error fetching user data.' });
    }
})

/*──────────────────────────── PATCH ROUTES ───────────────────────────────────
   PATCH: UPDATE — Used to partially update information in the database
────────────────────────────────────────────────────────────────────────────────*/
/* PATCH /users/editProfile
Body (every field is optional, only the fields sent are changed):
{ username, fullName: { firstName, lastName }, contactDetails: { email, contactNumber },
  address: { streetAddress, line2, city, province }, residentialStatus,
  consentToShare: { fullName, contactDetails, address, residentialStatus } }
- checkJwtToken: user must be logged in. The user is identified by the JWT (req.user.userId),
  never by an id in the URL, so a user can only edit their own profile.
- Only the fields listed in EDITABLE_TEXT_FIELDS / CONSENT_FIELDS can be changed, so a client
  cannot send admin, reputation, ban, password or dateOfBirth values.
- Empty strings are ignored (the form leaves a field blank to keep the current value).
Returns { success, message, user } with the updated user.*/
const EDITABLE_TEXT_FIELDS = [
    'username',
    'fullName.firstName',
    'fullName.lastName',
    'contactDetails.email',
    'contactDetails.contactNumber',
    'address.streetAddress',
    'address.line2',
    'address.city',
    'address.province',
    'residentialStatus',
];
const CONSENT_FIELDS = ['fullName', 'contactDetails', 'address', 'residentialStatus'];

// Helper to read a nested value from the request body using a dotted path, e.g. 'address.city'
const getPath = (obj, path) => path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);

// Readable labels for unique index errors
const DUPLICATE_LABELS = {
    username: 'Username',
    'contactDetails.contactNumber': 'Contact number',
};

router.patch('/editProfile', checkJwtToken, async (req, res) => {
    try {
        const userId = req.user.userId;// Set by generateToken in middleware.js
        const body = req.body || {};
        const updates = {};// Dotted paths so only the sent nested fields are changed, e.g. { 'address.city': 'Durban' }

        // Copy each editable text field that was sent as a non-empty string
        for (const path of EDITABLE_TEXT_FIELDS) {
            const value = getPath(body, path);
            if (value === undefined || value === null) continue;
            // Only accept strings (also blocks query objects such as { $gt: '' })
            if (typeof value !== 'string') {
                console.error(`[ERROR: userRoutes.js, /editProfile] Invalid value for ${path}`);
                return res.status(400).json({ success: false, message: `Invalid value for ${path}.` });
            }
            const trimmed = value.trim();
            if (trimmed) updates[path] = trimmed;// Blank = keep the current value
        }

        // Copy each consent checkbox that was sent as a boolean
        if (body.consentToShare && typeof body.consentToShare === 'object') {
            for (const field of CONSENT_FIELDS) {
                const value = body.consentToShare[field];
                if (typeof value === 'boolean') updates[`consentToShare.${field}`] = value;
            }
        }

        // Conditional rendering to check that there is something to update
        if (Object.keys(updates).length === 0) {
            console.error('[ERROR: userRoutes.js, /editProfile] No changes sent');
            return res.status(400).json({ success: false, message: 'No changes to save.' });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updates },
            {
                returnDocument: 'after',// Return the user after the update
                runValidators: true,// Apply the schema rules (length, regex, enum) to the changed fields
                context: 'query',
            }
        );
        // Conditional rendering to check if user exists
        if (!updatedUser) {
            console.error('[ERROR: userRoutes.js, /editProfile] User not found');
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        console.log(`[SUCCESS: userRoutes.js, /editProfile] Profile updated for user: ${userId}`, Object.keys(updates));
        return res.status(200).json({ success: true, message: 'Profile updated successfully.', user: updatedUser });
    } catch (error) {
        // Schema validation failed: return the first readable message
        if (error.name === 'ValidationError') {
            const firstError = Object.values(error.errors)[0];
            console.error('[ERROR: userRoutes.js, /editProfile]', firstError?.message);
            return res.status(400).json({ success: false, message: firstError?.message || 'Invalid profile details.' });
        }
        // Unique index violation (username or contact number already used by another user)
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern || {})[0] || '';
            const label = DUPLICATE_LABELS[field] || 'Value';
            console.error(`[ERROR: userRoutes.js, /editProfile] Duplicate ${field}`);
            return res.status(409).json({ success: false, message: `${label} is already registered.` });
        }
        console.error('[ERROR: userRoutes.js, /editProfile]', error.message);
        return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
})

/* PATCH /users/editPassword
Body: { currentPassword, newPassword }
- checkJwtToken: user must be logged in (sets req.user.userId)
- passwordUpdateRateLimiter: max 3 attempts per hour per IP (runs before validation so every attempt counts)
- checkPassword: newPassword must be 8+ characters with one special character
Passwords are compared and stored with util/passwordUtil.js, the same helpers
/auth/login and /auth/register use, so the new password works at the next login.*/
router.patch('/editPassword', checkJwtToken, passwordUpdateRateLimiter, checkPassword, async (req, res) => {
    try {
        const userId = req.user.userId;// Set by generateToken in middleware.js
        const { currentPassword, newPassword } = req.body || {};// Extract the current and new password from the request body

        // Conditional rendering to check that the current password is a non-empty string (also blocks query objects)
        if (typeof currentPassword !== 'string' || !currentPassword) {
            console.error('[ERROR: userRoutes.js, /editPassword] Current password is required');
            return res.status(400).json({ success: false, message: 'Current password is required.' });
        }
        // Conditional rendering to check that the new password is different from the current password
        if (currentPassword === newPassword) {
            console.error('[ERROR: userRoutes.js, /editPassword] New password matches current password');
            return res.status(400).json({ success: false, message: 'New password must be different from the current password.' });
        }

        const user = await User.findById(userId)
            .select('+password')// Include the password field for comparison (select: false in the schema)
            .exec();// Execute the query
        // Conditional rendering to check if user exists
        if (!user) {
            console.error('[ERROR: userRoutes.js, /editPassword] User not found');
            return res.status(404).json({ success: false, message: 'User not found.' });//Send a 404 (Not Found) status code with a message
        }

        // Same comparison /auth/login uses, so the password that works here is the one that works at login
        if (!(await passwordMatches(currentPassword, user.password))) {
            console.error('[ERROR: userRoutes.js, /editPassword] Current password is incorrect');
            return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
        }

        /* Update only the password field. updateOne avoids re-validating the
        whole user document (e.g. older documents missing newer required fields).
        preparePassword stores it in the same format /auth/login compares against*/
        const result = await User.updateOne(
            { _id: user._id },
            { $set: { password: await preparePassword(newPassword) } },
            { runValidators: true }// Still apply the password field's min/max length rules
        );
        // Conditional rendering to make sure the password was actually saved
        if (result.matchedCount === 0) {
            console.error('[ERROR: userRoutes.js, /editPassword] Password was not saved');
            return res.status(500).json({ success: false, message: 'Password could not be saved. Please try again.' });
        }

        console.log(`[SUCCESS: userRoutes.js, /editPassword] Password updated for user: ${userId}`);
        return res.status(200).json({ success: true, message: 'Password changed successfully.' });
    } catch (error) {
        console.error('[ERROR: userRoutes.js, /editPassword]', error.message);
        return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
})
/* GET /users/fetchUser/:id  (admin only, used by UserPanal.js)
Returns { success, user } with the full profile (users consent to admins seeing it at
registration via adminDataConsent), verifiedAlerts and the username of the admin who banned them*/
router.get('/fetchUser/:id', checkJwtToken, requireAdmin, checkUserId, async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .populate('ban.bannedBy', 'username')
            .exec();
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }
        await user.liftExpiredBan();// Show an expired ban as lifted
        const verified = await countVerifiedAlerts([user._id]);

        console.log(`[SUCCESS: userRoutes.js, GET /fetchUser] Returned user ${user._id}`);
        return res.status(200).json({
            success: true,
            user: { ...user.toJSON(), verifiedAlerts: verified.get(String(user._id)) || 0 },
        });
    } catch (error) {
        console.error('[ERROR: userRoutes.js, GET /fetchUser]', error.message);
        return res.status(500).json({ success: false, message: 'Error fetching user.' });
    }
})

/* PATCH /users/ban/:id  (admin only, used by BanUserForm.js)
Body: { reason, until }  (until is YYYY-MM-DD, optional: defaults to DEFAULT_BAN_DAYS from today)
- Admins cannot ban themselves or other admin users
- bannedBy and bannedAt are set by the server, not the client*/
router.patch('/ban/:id', generalRateLimiter, checkJwtToken, requireAdmin, checkUserId, async (req, res) => {
    try {
        const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';
        if (!reason) {
            return res.status(400).json({ success: false, message: 'A reason for the ban is required.' });
        }
        if (reason.length > MAX_BAN_REASON) {
            return res.status(400).json({ success: false, message: `The reason cannot exceed ${MAX_BAN_REASON} characters.` });
        }

        const now = new Date();
        let until;
        if (req.body?.until) {
            if (typeof req.body.until !== 'string') {
                return res.status(400).json({ success: false, message: 'Invalid ban end date.' });
            }
            until = new Date(req.body.until);
            if (Number.isNaN(until.getTime())) {
                return res.status(400).json({ success: false, message: 'Invalid ban end date.' });
            }
            if (until <= now) {
                return res.status(400).json({ success: false, message: 'The ban end date must be in the future.' });
            }
        } else {
            until = new Date(now.getTime() + DEFAULT_BAN_DAYS * 24 * 60 * 60 * 1000);
        }

        if (req.params.id === req.user.userId) {
            return res.status(400).json({ success: false, message: 'You cannot ban yourself.' });
        }
        const target = await User.findById(req.params.id).select('admin');
        if (!target) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }
        if (target.admin === true) {
            return res.status(403).json({ success: false, message: 'Admin users cannot be banned.' });
        }

        /* updateOne avoids re-validating the whole user document
        (e.g. older documents missing newer required fields)*/
        await User.updateOne(
            { _id: target._id },
            { $set: { ban: { isBanned: true, reason, bannedBy: req.user.userId, bannedAt: now, until } } }
        );

        console.log(`[SUCCESS: userRoutes.js, PATCH /ban] User ${target._id} banned by ${req.user.username} until ${until.toISOString()}`);
        return res.status(200).json({ success: true, message: 'User banned.' });
    } catch (error) {
        console.error('[ERROR: userRoutes.js, PATCH /ban]', error.message);
        return res.status(500).json({ success: false, message: 'Error banning user.' });
    }
})

/* PATCH /users/unban/:id  (admin only, used by UserPanal.js)
Lifts the user's ban straight away*/
router.patch('/unban/:id', generalRateLimiter, checkJwtToken, requireAdmin, checkUserId, async (req, res) => {
    try {
        const result = await User.updateOne({ _id: req.params.id }, { $set: { ban: { isBanned: false } } });
        if (result.matchedCount === 0) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }
        console.log(`[SUCCESS: userRoutes.js, PATCH /unban] User ${req.params.id} unbanned by ${req.user.username}`);
        return res.status(200).json({ success: true, message: 'Ban lifted.' });
    } catch (error) {
        console.error('[ERROR: userRoutes.js, PATCH /unban]', error.message);
        return res.status(500).json({ success: false, message: 'Error lifting ban.' });
    }
})

/*──────────────────────────── DELETE ROUTES ──────────────────────────────────
   DELETE: DELETE — Used to remove information from the database
────────────────────────────────────────────────────────────────────────────────*/
/* DELETE /users/deleteUser/:id  (current user only, used by Profile.js)
- checkJwtToken: user must be logged in (sets req.user.userId)
- The :id in the URL must match the id in the JWT, so a user can only delete their own profile.
- The user's alerts are kept (they remain part of the crime record); populated
  reportedBy fields will be null, so the client shows the reporter as 'Unknown'.*/
router.delete('/deleteUser/:id', generalRateLimiter, checkJwtToken, checkUserId, async (req, res) => {
    try {
        const userId = req.user.userId;// Set by generateToken in middleware.js
        // Conditional rendering to make sure users can only delete their own profile
        if (req.params.id !== String(userId)) {
            console.error(`[ERROR: userRoutes.js, DELETE /deleteUser] User ${userId} tried to delete user ${req.params.id}`);
            return res.status(403).json({ success: false, message: 'You can only delete your own profile.' });
        }

        const deletedUser = await User.findByIdAndDelete(userId);
        // Conditional rendering to check if user exists
        if (!deletedUser) {
            console.error('[ERROR: userRoutes.js, DELETE /deleteUser] User not found');
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        console.log(`[SUCCESS: userRoutes.js, DELETE /deleteUser] Profile deleted for user: ${userId}`);
        return res.status(200).json({ success: true, message: 'Profile deleted successfully.' });
    } catch (error) {
        console.error('[ERROR: userRoutes.js, DELETE /deleteUser]', error.message);
        return res.status(500).json({ success: false, message: 'Error deleting profile.' });
    }
})

module.exports = router;