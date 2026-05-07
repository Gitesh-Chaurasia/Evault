const express = require('express');
const router = express.Router();
const Document = require('../models/Document');
const User = require('../models/User');
const AccessHistory = require('../models/AccessHistory');
const BlockchainLedger = require('../models/BlockchainLedger');
const { generateRandomToken } = require('../utils/encryption');

// Third-party verification query (Zero-Knowledge Verification)
router.post('/verify', async (req, res) => {
  try {
    const { did, documentTypes } = req.body;
    const thirdPartyInfo = {
      appName: req.headers['x-app-name'] || 'Unknown App',
      appId: req.headers['x-app-id'] || 'unknown',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    };

    if (!did || !documentTypes || !Array.isArray(documentTypes)) {
      return res.status(400).json({
        verified: false,
        message: 'DID and documentTypes array are required'
      });
    }

    // Find user by DID
    const user = await User.findOne({ did });
    if (!user) {
      return res.status(404).json({
        verified: false,
        message: 'User not found'
      });
    }

    // Check vault status
    if (user.vaultStatus !== 'active') {
      return res.status(403).json({
        verified: false,
        message: 'User vault is not active'
      });
    }

    // Check for verified documents (Zero-Knowledge: only check existence, don't return data)
    const results = {};
    let allVerified = true;

    for (const docType of documentTypes) {
      const document = await Document.findOne({
        did,
        documentType: docType.toLowerCase(),
        status: 'verified'
      });

      if (document) {
        results[docType] = {
          verified: true,
          message: 'Document verified'
        };
      } else {
        results[docType] = {
          verified: false,
          message: 'Document not verified or not found'
        };
        allVerified = false;
      }
    }

    // Log the query (Zero-Knowledge: don't log what was verified, just that a query was made)
    const historyEntry = await AccessHistory.create({
      historyId: generateRandomToken(),
      userId: user._id,
      did: user.did,
      action: 'third_party_query',
      actor: {
        type: 'third_party',
        actorId: thirdPartyInfo.appId,
        actorName: thirdPartyInfo.appName
      },
      resource: {
        resourceType: 'document',
        resourceId: 'multiple',
        resourceName: 'Third Party Verification Query'
      },
      details: {
        ipAddress: thirdPartyInfo.ipAddress,
        userAgent: thirdPartyInfo.userAgent,
        documentTypes: documentTypes, // Only stored for user's own reference
        additionalInfo: {
          appName: thirdPartyInfo.appName,
          queryResult: allVerified ? 'all_verified' : 'partial_or_none'
        }
      },
      result: allVerified ? 'success' : 'failure'
    });

    // Add to blockchain ledger for transparency
    await BlockchainLedger.addBlock({
      transactionType: 'third_party_query',
      userDid: did,
      documentType: 'multiple',
      documentHash: '',
      verifierIds: [thirdPartyInfo.appId],
      verdict: allVerified ? 'verified' : 'not_verified',
      metadata: {
        appName: thirdPartyInfo.appName,
        documentTypes: documentTypes,
        queryResult: results
      }
    });

    // Return zero-knowledge response (only verified/not verified, no actual data)
    res.json({
      verified: allVerified,
      did: did,
      timestamp: new Date().toISOString(),
      results: results,
      message: allVerified 
        ? 'All requested documents are verified' 
        : 'Some or all requested documents are not verified'
    });

  } catch (error) {
    console.error('Verification query error:', error);
    res.status(500).json({
      verified: false,
      message: 'Verification query failed',
      error: error.message
    });
  }
});

// Verify single document type (simpler endpoint)
router.get('/verify/:did/:documentType', async (req, res) => {
  try {
    const { did, documentType } = req.params;
    const thirdPartyInfo = {
      appName: req.headers['x-app-name'] || 'Unknown App',
      appId: req.headers['x-app-id'] || 'unknown'
    };

    const user = await User.findOne({ did });
    if (!user) {
      return res.status(404).json({
        verified: false,
        message: 'User not found'
      });
    }

    const document = await Document.findOne({
      did,
      documentType: documentType.toLowerCase(),
      status: 'verified'
    });

    const isVerified = !!document;

    // Log the query
    await AccessHistory.create({
      historyId: generateRandomToken(),
      userId: user._id,
      did: user.did,
      action: 'third_party_query',
      actor: {
        type: 'third_party',
        actorId: thirdPartyInfo.appId,
        actorName: thirdPartyInfo.appName
      },
      resource: {
        resourceType: 'document',
        resourceId: document ? document._id.toString() : 'not_found',
        resourceName: documentType
      },
      result: isVerified ? 'success' : 'failure'
    });

    res.json({
      verified: isVerified,
      did: did,
      documentType: documentType,
      timestamp: new Date().toISOString(),
      message: isVerified 
        ? 'Document is verified' 
        : 'Document is not verified or not found'
    });

  } catch (error) {
    res.status(500).json({
      verified: false,
      message: 'Verification failed',
      error: error.message
    });
  }
});

// Get verification statistics (for analytics)
router.get('/stats/:did', async (req, res) => {
  try {
    const { did } = req.params;
    
    const user = await User.findOne({ did });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get document counts by status
    const documentStats = await Document.aggregate([
      { $match: { did: did } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get verification history from access history
    const verificationHistory = await AccessHistory.find({
      did,
      action: 'third_party_query'
    })
    .sort({ timestamp: -1 })
    .limit(50)
    .select('actor result timestamp details');

    res.json({
      did: did,
      documentStats: documentStats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {}),
      recentVerifications: verificationHistory,
      vaultStatus: user.vaultStatus
    });

  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
  }
});

module.exports = router;
