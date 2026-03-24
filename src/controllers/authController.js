const User = require('../models/User');
const OTP = require('../models/OTP');
const crypto = require('crypto');

// Generate 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Send OTP via Twilio
const sendOTPViaSMS = async (phone, otp) => {
  // In development, skip actual SMS sending
  if (process.env.NODE_ENV === 'development') {
    console.log(`[DEV] OTP for ${phone}: ${otp}`);
    return { success: true };
  }

  const twilio = require('twilio')(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

  await twilio.messages.create({
    body: `Your MyCozyCart verification code is: ${otp}. Valid for 10 minutes.`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phone,
  });

  return { success: true };
};

// GET /auth/login
exports.getLogin = (req, res) => {
  res.render('pages/auth/login', {
    title: 'Login - MyCozyCart',
    user: req.user || null,
    messages: {
      error: req.flash('error'),
      success: req.flash('success'),
    },
  });
};

// GET /auth/register
exports.getRegister = (req, res) => {
  res.render('pages/auth/register', {
    title: 'Create Account - MyCozyCart',
    user: req.user || null,
    messages: {
      error: req.flash('error'),
      success: req.flash('success'),
    },
  });
};

// POST /auth/send-otp
exports.sendOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone || !/^\+?[\d\s\-()]{10,15}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Invalid phone number' });
    }

    // Rate limit: max 3 OTPs per 15 minutes
    const recentOTPs = await OTP.countDocuments({
      phone,
      createdAt: { $gte: new Date(Date.now() - 15 * 60 * 1000) },
    });

    if (recentOTPs >= 3) {
      return res.status(429).json({
        success: false,
        message: 'Too many OTP requests. Please wait 15 minutes.',
      });
    }

    const otp = generateOTP();

    // Delete existing OTPs for this phone
    await OTP.deleteMany({ phone });

    // Create new OTP
    await OTP.create({ phone, otp });

    // Send OTP
    await sendOTPViaSMS(phone, otp);

    res.json({ success: true, message: 'OTP sent successfully' });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP' });
  }
};

// POST /auth/verify-otp
exports.verifyOTP = async (req, res) => {
  try {
    const { phone, otp, name } = req.body;

    const otpRecord = await OTP.findOne({ phone, verified: false });

    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'OTP not found or expired' });
    }

    if (otpRecord.attempts >= 5) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ success: false, message: 'Too many failed attempts' });
    }

    if (otpRecord.otp !== otp) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    if (otpRecord.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ success: false, message: 'OTP has expired' });
    }

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Find or create user
    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({
        name: name || `User${phone.slice(-4)}`,
        phone,
        isVerified: true,
        authProvider: 'phone',
      });
    }

    // Log in the user
    req.login(user, (err) => {
      if (err) {
        return res.status(500).json({ success: false, message: 'Login failed' });
      }
      res.json({ success: true, redirect: '/' });
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ success: false, message: 'Verification failed' });
  }
};

// POST /auth/register (email/password)
exports.postRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      req.flash('error', 'All fields are required');
      return res.redirect('/auth/register');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash('error', 'Email already registered');
      return res.redirect('/auth/register');
    }

    const user = await User.create({ name, email, password, isVerified: true });

    req.login(user, (err) => {
      if (err) {
        req.flash('error', 'Registration successful, please log in');
        return res.redirect('/auth/login');
      }
      req.flash('success', `Welcome to MyCozyCart, ${name}!`);
      res.redirect('/');
    });
  } catch (error) {
    console.error('Register error:', error);
    req.flash('error', 'Registration failed. Please try again.');
    res.redirect('/auth/register');
  }
};

// POST /auth/login
exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !user.password) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/auth/login');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/auth/login');
    }

    req.login(user, (err) => {
      if (err) {
        req.flash('error', 'Login failed');
        return res.redirect('/auth/login');
      }
      req.flash('success', `Welcome back, ${user.name}!`);
      res.redirect('/');
    });
  } catch (error) {
    console.error('Login error:', error);
    req.flash('error', 'Login failed. Please try again.');
    res.redirect('/auth/login');
  }
};

// GET /auth/logout
exports.logout = (req, res) => {
  req.logout((err) => {
    if (err) console.error(err);
    req.flash('success', 'You have been logged out');
    res.redirect('/auth/login');
  });
};

// GET /auth/otp
exports.getOTPPage = (req, res) => {
  res.render('pages/auth/otp', {
    title: 'Phone Verification - MyCozyCart',
    user: req.user || null,
    messages: {
      error: req.flash('error'),
      success: req.flash('success'),
    },
  });
};
