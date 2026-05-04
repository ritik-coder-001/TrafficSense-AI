const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// @route   POST api/auth/register
// @desc    Register user (Generate OTP)
router.post('/register', async (req, res) => {
  const { name, email, mobile, password, profilePhoto } = req.body;

  try {
    let user = await User.findOne({ $or: [{ email }, { mobile }] });
    if (user) {
      if (user.isVerified) {
        return res.status(400).json({ message: 'User already exists' });
      }
      // If not verified, update details and resend OTP
      user.name = name;
      user.password = password;
      user.profilePhoto = profilePhoto || '';
    } else {
      user = new User({ name, email, mobile, password, profilePhoto });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // Mark user as verified immediately (OTP bypassed)
    user.isVerified = true;
    
    // Log the initial registration as the first login session
    user.lastLogin = Date.now();
    user.loginCount = 1;
    user.loginHistory = [{
      timestamp: Date.now(),
      device: req.headers['user-agent'],
      ip: req.ip
    }];

    await user.save();

    // Return JWT token immediately
    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
      if (err) throw err;
      res.json({ message: 'Registration successful', token, user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile, role: user.role, profilePhoto: user.profilePhoto, loginHistory: user.loginHistory, loginCount: user.loginCount, lastLogin: user.lastLogin } });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/auth/verify-otp
// @desc    Verify OTP & activate account
router.post('/verify-otp', async (req, res) => {
  const { mobile, otp } = req.body;

  try {
    let user = await User.findOne({ mobile });
    if (!user || user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile, role: user.role, profilePhoto: user.profilePhoto } });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/auth/login
// @desc    Authenticate user & get token (Email or Mobile)
router.post('/login', async (req, res) => {
  const { identifier, password } = req.body; // identifier can be email or mobile

  try {
    let user = await User.findOne({ 
      $or: [{ email: identifier }, { mobile: identifier }] 
    });

    if (!user) return res.status(400).json({ message: 'Invalid Credentials' });
    if (!user.isVerified) return res.status(401).json({ message: 'Please verify your mobile number' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid Credentials' });

    // Tracking (Limit history to 50 items to keep document small and fast)
    user.lastLogin = Date.now();
    user.loginCount = (user.loginCount || 0) + 1;
    user.loginHistory.unshift({
      timestamp: Date.now(),
      device: req.headers['user-agent'],
      ip: req.ip
    });
    
    if (user.loginHistory.length > 50) {
      user.loginHistory = user.loginHistory.slice(0, 50);
    }
    
    const saveStart = Date.now();
    await user.save();
    console.log(`User save took: ${Date.now() - saveStart}ms`);

    const payload = { user: { id: user.id, role: user.role } };
    const jwtStart = Date.now();
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
      console.log(`JWT Sign took: ${Date.now() - jwtStart}ms`);
      if (err) throw err;
      res.json({ token, user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile, role: user.role, profilePhoto: user.profilePhoto, loginHistory: user.loginHistory, loginCount: user.loginCount, lastLogin: user.lastLogin } });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/auth/user
// @desc    Get user data
router.get('/user', require('../middleware/auth'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -otp');
    if (!user) return res.status(401).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/auth/profile
// @desc    Update profile
router.put('/profile', require('../middleware/auth'), async (req, res) => {
  const { name, mobile, profilePhoto, password } = req.body;
  try {
    let user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: 'User not found. Please log in again.' });
    if (name) user.name = name;
    if (mobile) user.mobile = mobile;
    if (profilePhoto) user.profilePhoto = profilePhoto;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }
    await user.save();
    res.json({ message: 'Profile updated', user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile, profilePhoto: user.profilePhoto } });
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).json({ message: err.message || 'Server Error' });
  }
});

module.exports = router;
