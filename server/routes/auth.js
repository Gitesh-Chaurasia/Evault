const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const twilio = require('twilio');
const User = require('../models/User');
const AccessHistory = require('../models/AccessHistory');
const { auth, generateToken } = require('../middleware/auth');
const { generateRandomToken } = require('../utils/encryption');
const speakeasy = require('speakeasy');

// Twilio client
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);
const twilioVerifySid = process.env.TWILIO_MESSAGING_SERVICE_SID; // Verify Service SID (VA...)

// Register new user and create vault
router.post('/register', async (req, res) => {
  try {
    const { mobileNumber, aadharNumber, email, password, fullName, dateOfBirth, alternateMobile, alternateEmail } = req.body;

    // Validate required fields (email is optional for rural users)
    if (!mobileNumber || !aadharNumber || !password || !fullName || !dateOfBirth) {
      return res.status(400).json({ message: 'Mobile number, Aadhar, name, date of birth and password are required' });
    }

    // Check if user already exists
    // Check if user already exists
    const orConditions = [{ mobileNumber }, { aadharNumber }];
    if (email) orConditions.push({ email });
    const existingUser = await User.findOne({ $or: orConditions });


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
      alternateMobile: alternateMobile || null,
      alternateEmail: alternateEmail || null,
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

// Login - Step 1: Verify password, send SMS OTP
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

    // Admins and verifiers bypass OTP — direct login
    if (user.isAdmin || user.isVerifier) {
      const token = generateToken(user._id);

      await AccessHistory.create({
        historyId: generateRandomToken(),
        userId: user._id,
        did: user.did,
        action: 'login',
        actor: {
          type: 'admin',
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
          userAgent: req.headers['user-agent'],
          method: 'direct_login'
        }
      });

      return res.json({
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          did: user.did,
          fullName: user.fullName,
          email: user.email,
          mobileNumber: user.mobileNumber,
          isAdmin: user.isAdmin,
          isVerifier: user.isVerifier
        }
      });
    }

    // Regular users: Send OTP via Twilio Verify API
    try {
      if (!twilioVerifySid) {
        return res.status(500).json({ message: 'SMS service not configured. Please contact support.' });
      }
      const toNumber = user.mobileNumber.startsWith('+') ? user.mobileNumber : `+91${user.mobileNumber}`;
      await twilioClient.verify.v2.services(twilioVerifySid)
        .verifications
        .create({ to: toNumber, channel: 'sms' });
    } catch (smsError) {
      console.error('Twilio Verify error:', smsError.message);
      return res.status(500).json({ message: 'Failed to send OTP via SMS. Please try again later.' });
    }

    // Return temp token and OTP requirement
    const tempToken = generateToken(user._id);
    res.json({
      message: 'OTP sent to your mobile number',
      requiresOTP: true,
      tempToken,
      mobileNumber: user.mobileNumber.replace(/\d(?=\d{4})/g, '*') // Mask number
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
});

// Login with Mobile + OTP (Step 1: send OTP)
router.post('/login-mobile', async (req, res) => {
  try {
    const { mobileNumber } = req.body;

    if (!mobileNumber) {
      return res.status(400).json({ message: 'Mobile number is required' });
    }

    // Normalize mobile number for query
    const normalizedMobile = mobileNumber.startsWith('+') ? mobileNumber : `+91${mobileNumber}`;
    const shortMobile = mobileNumber.replace(/^\+91/, '');

    // Find user by mobile number
    const user = await User.findOne({
      $or: [
        { mobileNumber: normalizedMobile },
        { mobileNumber: shortMobile },
        { mobileNumber: `+${shortMobile}` }
      ]
    });

    if (!user) {
      return res.status(400).json({ message: 'No account found with this mobile number' });
    }

    // Send OTP via Twilio Verify API
    try {
      if (!twilioVerifySid) {
        return res.status(500).json({ message: 'SMS service not configured. Please contact support.' });
      }
      const toNumber = user.mobileNumber.startsWith('+') ? user.mobileNumber : `+91${user.mobileNumber}`;
      await twilioClient.verify.v2.services(twilioVerifySid)
        .verifications
        .create({ to: toNumber, channel: 'sms' });
    } catch (smsError) {
      console.error('Twilio Verify error:', smsError.message);
      return res.status(500).json({ message: 'Failed to send OTP via SMS. Please try again later.' });
    }

    // Return temp token
    const tempToken = generateToken(user._id);
    res.json({
      message: 'OTP sent to your mobile number',
      requiresOTP: true,
      tempToken,
      mobileNumber: user.mobileNumber.replace(/\d(?=\d{4})/g, '*')
    });
  } catch (error) {
    console.error('Mobile login error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Verify 2FA (TOTP - kept for backward compatibility)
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

// Verify SMS OTP (User Portal MFA)
router.post('/verify-otp', async (req, res) => {
  try {
    const { tempToken, otp } = req.body;

    if (!tempToken || !otp) {
      return res.status(400).json({ message: 'Temporary token and OTP are required' });
    }

    const decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(400).json({ message: 'Invalid session' });
    }

    // Verify OTP via Twilio Verify API
    let twilioCheck;
    try {
      const toNumber = user.mobileNumber.startsWith('+') ? user.mobileNumber : `+91${user.mobileNumber}`;
      twilioCheck = await twilioClient.verify.v2.services(twilioVerifySid)
        .verificationChecks
        .create({ to: toNumber, code: otp });
    } catch (verifyError) {
      console.error('Twilio Verify check error:', verifyError.message);
      return res.status(400).json({ message: 'OTP verification failed. Please try again.' });
    }

    if (!twilioCheck.valid) {
      return res.status(400).json({ message: 'Invalid OTP. Please try again.' });
    }

    // Update last login
    user.updateLastLogin();

    // Generate auth token
    const authToken = generateToken(user._id);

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
        userAgent: req.headers['user-agent'],
        method: 'sms_otp'
      }
    });

    res.json({
      message: 'Login successful',
      token: authToken,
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
    console.error('OTP verification error:', error);
    res.status(500).json({ message: 'OTP verification failed', error: error.message });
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
