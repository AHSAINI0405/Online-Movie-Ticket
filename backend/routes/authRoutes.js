const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile, sendOTP, verifyOTP, forgotPassword, resetPassword, refreshToken, changePassword, verifyEmail } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.get('/verify-email/:token', verifyEmail);
router.post('/login', loginUser);
router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/refresh-token', refreshToken);
router.put('/change-password', protect, changePassword);
router.get('/profile', protect, getUserProfile);

module.exports = router;
