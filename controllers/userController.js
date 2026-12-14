const bcrypt = require('bcrypt');
const User = require('../models/User');
const Report = require('../models/Report'); // Adjust path if your model is named differently

// Helper to format user public data
const toPublicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
});

// GET /api/users/profile - Get currently authenticated user's profile
exports.getProfile = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({
            success: true,
            user: toPublicUser(user),
        });
    } catch (err) {
        console.error('[userController.getProfile] error:', err);
        return res.status(500).json({
            message: 'Something went wrong. Please try again.',
            ...(process.env.NODE_ENV !== 'production' && { error: err?.message }),
        });
    }
};

// PUT /api/users/profile - Update user profile details (name and/or email)
exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { name, email } = req.body;
        const updates = {};

        if (name) {
            updates.name = name.trim();
        }

        if (email) {
            const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            const normalizedEmail = email.toLowerCase().trim();

            if (!EMAIL_FORMAT.test(normalizedEmail)) {
                return res.status(400).json({ message: 'Please enter a valid email i.e: user@somewhere.com' });
            }

            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: userId },
            });

            if (existingUser) {
                return res.status(409).json({ message: 'Email is already in use by another account' });
            }

            updates.email = normalizedEmail;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: 'Please provide a name or email to update.' });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updates,
            { new: true, runValidators: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: toPublicUser(updatedUser),
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: 'An account with this email already exists' });
        }

        console.error('[userController.updateProfile] error:', err);
        return res.status(500).json({
            message: 'Something went wrong. Please try again.',
            ...(process.env.NODE_ENV !== 'production' && { error: err?.message }),
        });
    }
};

// DELETE /api/users/account - Permanently delete authenticated user's account and their reports
exports.deleteAccount = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) {
            return res.status(401).json({ message: 'Not authenticated.' });
        }

        const { password } = req.body || {};

        const user = await User.findById(userId).select('+password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (password) {
            if (!user.password) {
                return res.status(400).json({ message: 'Password verification is unavailable for this account.' });
            }
            const matches = await bcrypt.compare(password, user.password);
            if (!matches) {
                return res.status(401).json({ message: 'Incorrect password.' });
            }
        }

        const reportFilter = {
            $or: [
                { createdBy: userId },
                { userId: userId },
                { user: userId },
                { author: userId },
            ],
        };

        const deletedReports = await Report.deleteMany(reportFilter);
        await User.findByIdAndDelete(userId);

        return res.status(200).json({
            success: true,
            message: 'Account and associated reports deleted successfully',
            deletedReportsCount: deletedReports.deletedCount || 0,
        });
    } catch (err) {
        console.error('[userController.deleteAccount] error:', err);
        return res.status(500).json({
            message: 'Something went wrong. Please try again.',
            ...(process.env.NODE_ENV !== 'production' && { error: err?.message }),
        });
    }
};
