const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  mobile: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profilePhoto: { type: String, default: '' },
  role: { type: String, default: 'user' },
  isVerified: { type: Boolean, default: false },
  otp: { type: String },
  otpExpires: { type: Date },
  loginCount: { type: Number, default: 0 },
  lastLogin: { type: Date },
  loginHistory: [{
    timestamp: { type: Date, default: Date.now },
    device: { type: String },
    ip: { type: String }
  }],
  createdAt: { type: Date, default: Date.now }
});

// Indexes for faster lookups (redundant if unique: true is used, but good to keep explicit if needed)
// However, unique: true in the schema already creates these, so we only need additional compound indexes if required.

module.exports = mongoose.model('User', UserSchema);
