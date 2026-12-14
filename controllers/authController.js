const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

const logAuthError = (action, req, err) => {
    console.error(`[authController.${action}] ${req.method} ${req.originalUrl}`, {
        message: err?.message,
        name: err?.name,
        code: err?.code,
        stack: err?.stack,
    });
};

const serverErrorResponse = (err) => ({
    message: 'Something went wrong. Please try again.',
    ...(process.env.NODE_ENV !== 'production' && { error: err?.message }),
});

// Function to Generate Tokens
const signinToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error('Missing required environment variable: JWT_SECRET');
    }

    return jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

// Function to Return Public Data to the Client
const toPublicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
});

// POST /api/auth/signup
exports.signup = async (req, res) => {
    try {
        const { email, name, password } = req.body;

        // Validate all fields
        if (!email || !name || !password) {
            return res.status(400).json({ message: 'All fields are required!' });
        }

        // Validate Email format
        if (!EMAIL_FORMAT.test(email)) {
            return res.status(400).json({ message: 'Please enter a valid email i.e: user@somewhere.com' });
        }

        // Validate Password Length
        if (password.length < MIN_PASSWORD_LENGTH) {
            return res.status(400).json({ message: 'Password MUST be at least 8 characters' });
        }

        // Check Existing User by Email
        const exist = await User.findOne({ email: email.toLowerCase().trim() });
        if (exist) {
            return res.status(400).json({ message: 'User already exists!' });
        }

        // Hash the Password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save User (Matched SB-14 schema fields: name, password, role)
        const saveUser = await User.create({
            email: email.toLowerCase().trim(),
            name,
            password: hashedPassword,
            role: 'commuter',
        });

        return res.status(201).json({
            token: signinToken(saveUser),
            user: toPublicUser(saveUser),
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: 'An account with this email already exists' });
        }

        logAuthError('signup', req, err);
        return res.status(500).json(serverErrorResponse(err));
    }
};

// POST /api/auth/signin
exports.signin = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate Empty fields
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required!' });
        }

        // Explicitly select password since select: false is set in the SB-14 User schema
        const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
        const invalid = { message: 'Invalid email or password' };

        if (!user) return res.status(401).json(invalid);

        if (!user.password) {
            throw new Error(`User ${user._id} has no password hash stored in MongoDB`);
        }

        const matches = await bcrypt.compare(password, user.password);
        if (!matches) return res.status(401).json(invalid);

        return res.status(200).json({
            token: signinToken(user),
            user: toPublicUser(user),
        });
    } catch (err) {
        logAuthError('signin', req, err);
        return res.status(500).json(serverErrorResponse(err));
    }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) {
            return res.status(401).json({ message: 'Not authenticated.' });
        }

        const user = await User.findById(userId).select('name email role');
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        return res.status(200).json({
            user: toPublicUser(user),
        });
    } catch (err) {
        logAuthError('getMe', req, err);
        return res.status(500).json(serverErrorResponse(err));
    }
};

// POST /api/auth/signout - Acknowledge sign-out (client clears stored token)
exports.signout = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            message: 'Signed out successfully.',
        });
    } catch (err) {
        logAuthError('signout', req, err);
        return res.status(500).json(serverErrorResponse(err));
    }
};
