const express = require('express');
const router = express.Router();
const User = require('../models/User');
const AccessHistory = require('../models/AccessHistory');
const { auth, generateToken } = require('../middleware/auth');
const { generateRandomToken } = require('../utils/encryption');
const speakeasy = require('speakeasy');

// Register new user and create vault
router.post('/register', async (req, res) => {
  try {
    const { mobileNumber, aadharNumber, email, password, fullName, dateOfBirth } = req.body;

    // Validate required fields
    if (!mobileNumber || !aadharNumber || !email || !password || !fullName || !dateOfBirth) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { mobileNumber },
        { aadharNumber },
        { email }
      ]
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this mobile, aadhar, or email' });
    }

    // Generate unique DID
    const did = User.generateDID();

    // Create new user
    const user = new User({
      did,
      mobileNumber,
      aadharNumber,
      email,
      password,
      fullName,
      dateOfBirth: new Date(dateOfBirth),
      isVerified: false
    });

    await user.save();

    // Generate access token
    const token = generateToken(user._id);

    // Log vault creation
    await AccessHistory.create({
      historyId: generateRandomToken(),
      userId: user._id,
      did: user.did,
      action: 'vault_created',
      actor: {
        type: 'user',
        actorId: user._id.toString(),
        actorName: user.fullName
      },
      resource: {
        resourceType: 'vault',
        resourceId: user.did,
        resourceName: 'User Vault'
      },
      details: {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });

    res.status(201).json({
      message: 'Vault created successfully',
      token,
      user: {
        id: user._id,
        did: user.did,
        fullName: user.fullName,
        email: user.email,
        mobileNumber: user.mobileNumber
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if 2FA is enabled
    if (user.twoFactorEnabled) {
      return res.json({
        message: '2FA required',
        requires2FA: true,
        tempToken: generateToken(user._id) // Temporary token for 2FA verification
      });
    }

    // Update last login
    user.updateLastLogin();

    // Generate token
    const token = generateToken(user._id);

    // Log login
    await AccessHistory.create({
      historyId: generateRandomToken(),
      userId: user._id,
      did: user.did,
      action: 'login',
      actor: {
        type: 'user',
        actorId: user._id.toString(),
        actorName: user.fullName
      },
      resource: {
        resourceType: 'user_profile',
        resourceId: user._id.toString(),
        resourceName: 'User Account'
      },
      details: {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        did: user.did,
        fullName: user.fullName,
        email: user.email,
        mobileNumber: user.mobileNumber,
        twoFactorEnabled: user.twoFactorEnabled,
        isAdmin: user.isAdmin,
        isVerifier: user.isVerifier
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
});

// Verify 2FA
router.post('/verify-2fa', async (req, res) => {
  try {
    const { tempToken, token } = req.body;

    const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user || !user.twoFactorSecret) {
      return res.status(400).json({ message: 'Invalid 2FA setup' });
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token,
      window: 1
    });

    if (!verified) {
      return res.status(400).json({ message: 'Invalid 2FA token' });
    }

    const authToken = generateToken(user._id);
    user.updateLastLogin();

    res.json({
      message: '2FA verification successful',
      token: authToken,
      user: {
        id: user._id,
        did: user.did,
        fullName: user.fullName,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: '2FA verification failed', error: error.message });
  }
});

// Setup 2FA
router.post('/setup-2fa', auth, async (req, res) => {
  try {
    const secret = speakeasy.generateSecret({
      name: `DigitalVault:${req.user.email}`
    });

    req.user.twoFactorSecret = secret.base32;
    await req.user.save();

    res.json({
      message: '2FA setup initiated',
      secret: secret.base32,
      qrCodeUrl: secret.otpauth_url
    });
  } catch (error) {
    res.status(500).json({ message: '2FA setup failed', error: error.message });
  }
});

// Enable 2FA
router.post('/enable-2fa', auth, async (req, res) => {
  try {
    const { token } = req.body;

    const verified = speakeasy.totp.verify({
      secret: req.user.twoFactorSecret,
      encoding: 'base32',
      token,
      window: 1
    });

    if (!verified) {
      return res.status(400).json({ message: 'Invalid 2FA token' });
    }

    req.user.twoFactorEnabled = true;
    await req.user.save();

    // Log 2FA enable
    await AccessHistory.create({
      historyId: generateRandomToken(),
      userId: req.user._id,
      did: req.user.did,
      action: 'two_factor_enabled',
      actor: {
        type: 'user',
        actorId: req.user._id.toString(),
        actorName: req.user.fullName
      },
      resource: {
        resourceType: 'user_profile',
        resourceId: req.user._id.toString(),
        resourceName: 'User Account'
      }
    });

    res.json({ message: '2FA enabled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to enable 2FA', error: error.message });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -twoFactorSecret');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get user data', error: error.message });
  }
});

module.exports = router;
