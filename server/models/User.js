const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  did: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  mobileNumber: {
    type: String,
    required: true,
    unique: true
  },
  aadharNumber: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: false,
    unique: true,
    sparse: true,  // allows multiple null values in unique index
    default: null
  },
  alternateMobile: {
    type: String,
    default: null
  },
  alternateEmail: {
    type: String,
    default: null
  },
  password: {
    type: String,
    required: true
  },
  fullName: {
    type: String,
    required: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  twoFactorSecret: {
    type: String,
    default: null
  },
  twoFactorEnabled: {
    type: Boolean,
    default: false
  },
  smsOtpCode: {
    type: String,
    default: null
  },
  smsOtpExpires: {
    type: Date,
    default: null
  },
  smsMfaEnabled: {
    type: Boolean,
    default: true
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  isVerifier: {
    type: Boolean,
    default: false
  },
  verifierId: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date,
    default: null
  },
  vaultStatus: {
    type: String,
    enum: ['active', 'locked', 'suspended'],
    default: 'active'
  }
});

// Generate unique DID before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Generate DID method
userSchema.statics.generateDID = function() {
  const timestamp = Date.now().toString(36);
  const randomBytes = crypto.randomBytes(16).toString('hex');
  const hash = crypto.createHash('sha256')
    .update(`${timestamp}${randomBytes}`)
    .digest('hex');
  return `did:vault:${hash.substring(0, 32)}`;
};

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Update last login
userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  return this.save();
};

module.exports = mongoose.model('User', userSchema);
