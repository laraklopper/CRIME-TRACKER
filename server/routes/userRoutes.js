/*userRoutes.js
mounted at /users by app.js
-GET: /fetchUsers - fetch all users (admin only)
-GET: /currentUser - fetch the current logged-in user (requires a valid JWT token in the Authorization header)
-PATCH: /editProfile/:id - update user information (current user only)
-PATCH: /editPassword/:id - edit user password (current user only)
- DELETE: /deleteUser/:id - delete a userProfile (current user only)
All routes require a valid JWT token in the Authorization header for user authorization, except for the auth/login and auth/register routes which are handled in authRoutes.js and do not require a <Bearer> header for user authorization.
*/
require('dotenv').config()
const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router()
const User = require('../models/userSchema')
const {checkJwtToken, checkPassword, passwordUpdateRateLimiter} =require('./middleware')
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
// PATCH /users/editPassword
router.patch('/editPassword', checkJwtToken, checkPassword, passwordUpdateRateLimiter, async (req, res) => {
    try {
         const userId = req.user.id;// Extract userId from the decoded token payload
            const { currentPassword, newPassword } = req.body || {};//Extract currentPassword and new (already hashed) password from the request body

            const user = await User.findById(userId)
                .select('+password')// Include the password field for comparison
                .exec();// Execute the query
                // Conditional rendering to check if user exists
            if (!user) {
                console.error('[ERROR: userRoutes.js, /editPassword] User not found');
                return res.status(404).json({ message: 'User not found.' });//Send a 404 (Not Found) status code with a message
            }

            const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
            if (!isCurrentPasswordValid) {
                console.error('[ERROR: userRoutes.js, /editPassword] Current password is incorrect');
                return res.status(401).json({ message: 'Current password is incorrect.' });
            }

            user.password = newPassword;
            await user.save();// Save the updated user

            console.log(`[INFO: userRoutes.js, /editPassword] Password updated for user: ${userId}`);
            return res.status(200).json({ message: 'Password changed successfully.' });

    } catch (error) {
         console.error('[ERROR: userRoutes.js, /editPassword]', error.message);
            res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
})


module.exports = router;