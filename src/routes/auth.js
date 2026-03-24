const express = require('express');
const router = express.Router();
const passport = require('passport');
const authController = require('../controllers/authController');
const { ensureGuest } = require('../middleware/auth');

router.get('/login', ensureGuest, authController.getLogin);
router.get('/register', ensureGuest, authController.getRegister);
router.get('/otp', ensureGuest, authController.getOTPPage);

router.post('/register', ensureGuest, authController.postRegister);
router.post('/login', ensureGuest, authController.postLogin);
router.post('/send-otp', authController.sendOTP);
router.post('/verify-otp', authController.verifyOTP);

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: '/auth/login', failureFlash: true }),
  (req, res) => {
    req.flash('success', `Welcome, ${req.user.name}!`);
    res.redirect('/');
  }
);

router.get('/logout', authController.logout);

module.exports = router;
