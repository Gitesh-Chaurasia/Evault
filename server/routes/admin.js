const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Document = require('../models/Document');
const VerificationRequest = require('../models/VerificationRequest');
const BlockchainLedger = require('../models/BlockchainLedger');
const { adminAuth } = require('../middleware/auth');

// Get dashboard stats for admin
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const stats = {
      totalUsers: await User.countDocuments({ isAdmin: false, isVerifier: false }),
      totalDocuments: await Document.countDocuments(),
      pendingVerifications: await VerificationRequest.countDocuments({ status: { $in: ['pending', 'assigned', 'in_review'] } }),
      completedVerifications: await VerificationRequest.countDocuments({ status: { $in: ['verified', 'rejected'] } }),
      totalVerifiers: await User.countDocuments({ isVerifier: true }),
      blockchainBlocks: await BlockchainLedger.countDocuments()
    };

    res.json({ stats });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch dashboard stats', error: error.message });
  }
});

// Get all verification requests (for admin oversight)
router.get('/verification-requests', adminAuth, async (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (status !== 'all') {
      query.status = status;
    }

    const requests = await VerificationRequest.find(query)
      .populate('userId', 'fullName did email')
      .populate('documentId', 'documentName documentType')
      .populate('assignedVerifiers.verifierId', 'fullName email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await VerificationRequest.countDocuments(query);

    res.json({
      requests,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRequests: total
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch verification requests', error: error.message });
  }
});

// Get blockchain ledger
router.get('/blockchain', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    
    const blocks = await BlockchainLedger.find()
      .sort({ blockIndex: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await BlockchainLedger.countDocuments();
    const isValid = await BlockchainLedger.verifyChain();

    res.json({
      blocks,
      chainValid: isValid,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalBlocks: total
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch blockchain', error: error.message });
  }
});

// Get all users
router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    
    const query = { isAdmin: false };
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { did: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password -twoFactorSecret')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalUsers: total
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

// Add new verifier
router.post('/add-verifier', adminAuth, async (req, res) => {
  try {
    const { email, fullName, mobileNumber } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });
    
    if (!user) {
      // Create new user as verifier
      const tempPassword = Math.random().toString(36).substring(2, 15);
      user = new User({
        did: User.generateDID(),
        email,
        fullName,
        mobileNumber,
        password: tempPassword,
        aadharNumber: 'VERIFIER-' + Date.now(),
        dateOfBirth: new Date(),
        isVerifier: true
      });
      await user.save();

      // TODO: Send email with temporary password
      res.status(201).json({
        message: 'New verifier created successfully',
        verifier: {
          id: user._id,
          email: user.email,
          fullName: user.fullName,
          tempPassword // In production, send this via email
        }
      });
    } else {
      // Update existing user to verifier
      user.isVerifier = true;
      await user.save();

      res.json({
        message: 'User promoted to verifier',
        verifier: {
          id: user._id,
          email: user.email,
          fullName: user.fullName
        }
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to add verifier', error: error.message });
  }
});

module.exports = router;
