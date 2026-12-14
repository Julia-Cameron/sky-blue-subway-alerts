const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const protect = require('../middleware/auth'); // Optional if your signout handler checks req.user or token

// POST /api/auth/signup - Register a new commuter account
router.post('/signup', authController.signup);

// POST /api/auth/signin - Login an existing user and return a JWT
router.post('/signin', authController.signin);

// POST /api/auth/signout - Sign out current session
router.post('/signout', authController.signout);

// GET /api/auth/me - Get current user
router.get('/me', protect, authController.getMe);

module.exports = router;
