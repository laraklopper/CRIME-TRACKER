/*auth endpoints : mounted at /auth by app.js
POST: /login - submit user login
POST: /register - submit registration to add a new user
PATCH: /setAdmin - upgrade user to admin (21+ and user for 1 day during development)
PATCH: /clearAdmin - remove admin status from the user
All passwords are saved in Plaintext for development,
auth/login auth/register routes do not require a <Bearer> header for user authorization*/
const express = require('express')
const router = express.Router()
const User = require('../models/userSchema');
const { loginRateLimiter, generalRateLimiter, checkAge, checkPassword, generateToken } = require('./middleware');

router.post('/login', loginRateLimiter, async (req, res) => {
  const { username, password } = req.body || {};
    // Both fields must be non-empty strings (also blocks query objects like {"$ne": ""})
    if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
    }
    try {
        // Plaintext password comparison during development (password is select:false, so it is not returned)
        const user = await User.findOne({ username: username.trim(), password });
        if (!user) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }
        const token = generateToken(user);// Signed JWT, verified by checkJwtToken on protected routes
        res.json({ message: 'Login successful', token, user });
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

router.post('/register', generalRateLimiter, checkAge, checkPassword, async (req, res) => {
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

  module.exports = router;