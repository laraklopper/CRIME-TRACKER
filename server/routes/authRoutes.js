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
const { loginRateLimiter, generalRateLimiter, checkAge, checkPassword } = require('./middleware');

router.post('/login', loginRateLimiter, async (req, res) => {
  const { username, password } = req.body;
    try {
        const user = await User.findOne({ username
, password });
        if (!user) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }
        // Generate a token (for simplicity, using a dummy token here)
        const token = 'dummy-token'; //
        res.json({ message: 'Login successful', token, user });
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

router.post('/register', generalRateLimiter, checkAge, checkPassword, async (req, res) => {
  const newUserData = req.body;
  try {
    const existingUser = await User.findOne({ username: newUserData.username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }
    const newUser = new User(newUserData);
    await newUser.save();
    res.status(201).json({ message: 'User registered successfully' });
  }
    catch (error) {
    console.error('Error during registration:', error);
    res.status(500).json({ message: 'Internal server error' });
  } });

  module.exports = router;