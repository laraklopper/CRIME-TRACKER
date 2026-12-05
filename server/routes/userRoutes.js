/*userRoutes.js
mounted at /users by app.js
-GET: /fetchUsers - fetch all users (admin only)
-GET: /currentUser - fetch the current logged-in user (requires a valid JWT token in the Authorization header)
- GET : /fetchUser/:id - fetch single user
-PATCH: /editProfile - update user information (curr ent user only, identified by the JWT)
-PATCH: /editPassword - edit user password (current user only, identified by the JWT)
- PATCH: /banUser - ban a user (default time 14 days)
- DELETE: /deleteUser/:id - delete a userProfile (current user only)
All routes require a valid JWT token in the Authorization header for user authorization, except for the auth/login and auth/register routes which are handled in authRoutes.js and do not require a <Bearer> header for user authorization.
*/
require('dotenv').config()
const express = require('express');
const router = express.Router()
const User = require('../models/userSchema')
const {checkJwtToken, checkPassword, passwordUpdateRateLimiter} =require('./middleware')
const { preparePassword, passwordMatches } = require('../util/passwordUtil')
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

// Returns all user documents in the database (admin/internal use).
// Requires a valid JWT access token via checkJwtToken middleware.
router.get('/fetchUsers', checkJwtToken, async (req, res) => {
    try {
        const users = await User.find()    // Fetch every user document in the collection
        .select('-password')           // Strip the password field from all returned documents
        .exec();                       // Execute the query
        
        console.log(`[SUCCESS: userRoutes.js, GET /fetchUsers] Returned ${users.length} users`);
        return res.status(200).json(users); // Return the array of user objects to the client
    } catch (error) {
        console.error('[ERROR: userRoutes.js, GET /] Error fetching users:', error.message);// Log an error message in the console for debugging purposes
        return res.status(500).json({ message: 'Internal Server Error', error: error.message });// Return a 500 (Internal Server Error) status code with a message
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
// Route to ban a user
router.patch('/ban:id')

module.exports = router;