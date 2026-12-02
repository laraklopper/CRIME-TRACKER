/*auth endpoints : mounted at /auth by app.js
POST: /login - submit user login
POST: /register - submit registration to add a new user
PATCH: /setAdmin - upgrade user to admin (OWNER, 21+, not banned, user for 1 day during development)
PATCH: /declineAdmin - decline the one-time admin registration offer
PATCH: /clearAdmin - remove admin status from the user
Passwords are stored and compared with util/passwordUtil.js (plaintext in development,
bcrypt when HASH_PASSWORDS=true),
auth/login auth/register routes do not require a <Bearer> header for user authorization*/
const express = require('express')
const router = express.Router()
const User = require('../models/userSchema');
const { loginRateLimiter, generalRateLimiter, checkAge, checkPassword, generateToken, checkJwtToken, registrationRateLimiter } = require('./middleware');
const { preparePassword, passwordMatches } = require('../util/passwordUtil');

router.post('/login', loginRateLimiter, async (req, res) => {
  const { username, password } = req.body || {};
    // Both fields must be non-empty strings (also blocks query objects like {"$ne": ""})
    if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
    }
    try {
        // Find the user by username, then compare the password with the same helper /users/editPassword uses
        const user = await User.findOne({ username: username.trim() })
            .select('+password');// password is select:false, include it for the comparison (removed again by toJSON)
        if (!user || !(await passwordMatches(password, user.password))) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }
        const token = generateToken(user);// Signed JWT, verified by checkJwtToken on protected routes
        res.json({ message: 'Login successful', token, user });
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

router.post('/register', generalRateLimiter, checkAge, checkPassword, registrationRateLimiter, async (req, res) => {
  const {
    username, fullName, dateOfBirth, contactDetails, address,
    residentialStatus, password, consentToShare, adminDataConsent,
  } = req.body || {};
  /*Only copy the fields a user may set at registration, so a client
  cannot send admin, reputation or ban values*/
  const newUserData = {
    username,
    fullName,
    dateOfBirth,
    contactDetails,
    address,
    residentialStatus,
    password,
    consentToShare: {
      fullName: consentToShare?.fullName === true,
      contactDetails: consentToShare?.contactDetails === true,
      address: consentToShare?.address === true,
      residentialStatus: consentToShare?.residentialStatus === true,
    },
    adminDataConsent: adminDataConsent === true,
  };
  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }
    newUserData.password = await preparePassword(password);// Stored the same way /auth/login and /users/editPassword expect
    const newUser = new User(newUserData);
    await newUser.save();
    res.status(201).json({ message: 'User registered successfully' });
  }
  catch (error) {
    // Schema validation failed: return the first readable message
    if (error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0];
      return res.status(400).json({ message: firstError?.message || 'Invalid registration details' });
    }
    // Unique index violation (username or contact number already registered)
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'field';
      const label = field.includes('contactNumber') ? 'Contact number' : 'Username';
      return res.status(400).json({ message: `${label} is already registered` });
    }
    console.error('Error during registration:', error);
    res.status(500).json({ message: 'Internal server error' });
  } });

/*=============================
ADMIN REGISTRATION
The admin option is offered once (adminOfferUsed). Each route returns a fresh
token, because the token carries the isAdmin claim, and the updated user
==============================*/
// Helper to respond with the updated user and a token matching their admin status
const sendUserWithToken = (res, user, message) =>
  res.status(200).json({ message, token: generateToken(user), user });

// PATCH /auth/setAdmin - upgrade the logged-in user to admin if they meet the requirements
router.patch('/setAdmin', generalRateLimiter, checkJwtToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.liftExpiredBan();// An expired ban should not block the user

    if (user.admin) return res.status(400).json({ message: 'You are already an admin' });
    if (user.adminOfferUsed) {
      return res.status(403).json({ message: 'The admin registration option has already been used' });
    }
    const reason = user.adminIneligibleReason();
    if (reason) return res.status(403).json({ message: reason });

    /*Conditional update so two simultaneous requests cannot both succeed
    or slip past an offer used in between*/
    const updatedUser = await User.findOneAndUpdate(
      { _id: user._id, admin: false, adminOfferUsed: { $ne: true } },
      { $set: { admin: true, adminSince: new Date(), adminOfferUsed: true } },
      { returnDocument: 'after' }
    );
    if (!updatedUser) {
      return res.status(409).json({ message: 'The admin registration option has already been used' });
    }
    console.log(`[SUCCESS: authRoutes.js, PATCH /setAdmin] ${updatedUser.username} registered as admin`);
    return sendUserWithToken(res, updatedUser, 'Registered as admin');
  } catch (error) {
    console.error('[ERROR: authRoutes.js, PATCH /setAdmin]', error.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

// PATCH /auth/declineAdmin - the user declines the one-time admin offer
router.patch('/declineAdmin', generalRateLimiter, checkJwtToken, async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.user.userId, admin: false },
      { $set: { adminOfferUsed: true } },
      { returnDocument: 'after' }
    );
    if (!user) return res.status(400).json({ message: 'User not found or already an admin' });
    console.log(`[SUCCESS: authRoutes.js, PATCH /declineAdmin] ${user.username} declined admin`);
    return sendUserWithToken(res, user, 'Admin registration declined');
  } catch (error) {
    console.error('[ERROR: authRoutes.js, PATCH /declineAdmin]', error.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

/*PATCH /auth/clearAdmin - the logged-in user gives up admin status.
The one-time offer stays used, so they cannot register as admin again*/
router.patch('/clearAdmin', generalRateLimiter, checkJwtToken, async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.user.userId, admin: true },
      { $set: { admin: false, adminOfferUsed: true }, $unset: { adminSince: '' } },
      { returnDocument: 'after' }
    );
    if (!user) return res.status(400).json({ message: 'User not found or not an admin' });
    console.log(`[SUCCESS: authRoutes.js, PATCH /clearAdmin] ${user.username} is no longer an admin`);
    return sendUserWithToken(res, user, 'Admin status removed');
  } catch (error) {
    console.error('[ERROR: authRoutes.js, PATCH /clearAdmin]', error.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;