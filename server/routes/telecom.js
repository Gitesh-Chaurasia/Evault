const express = require('express');
const router = express.Router();
const twilio = require('twilio');
const User = require('../models/User');
const Document = require('../models/Document');
const AccessHistory = require('../models/AccessHistory');
const BlockchainLedger = require('../models/BlockchainLedger');
const { generateRandomToken } = require('../utils/encryption');

// Twilio client
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);
const twilioVerifySid = process.env.TWILIO_MESSAGING_SERVICE_SID;

// Telecom API key middleware
const telecomAuth = async (req, res, next) => {
  const apiKey = req.headers['x-telecom-api-key'];
  // For now, allow any request with a valid-looking header
  // In production, validate against registered telecom companies
  if (!apiKey) {
    return res.status(401).json({ message: 'Telecom API key required' });
  }
  req.telecomInfo = {
    companyName: req.headers['x-telecom-name'] || 'Unknown Telecom',
    apiKey: apiKey
  };
  next();
};

// 1. Lookup user by phone number (check if vault exists)
router.post('/lookup', telecomAuth, async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ found: false, message: 'Phone number required' });
    }

    // Normalize phone number
    const normalizedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
    const shortPhone = phoneNumber.replace(/^\+91/, '');

    const user = await User.findOne({
      $or: [
        { mobileNumber: normalizedPhone },
        { mobileNumber: shortPhone },
        { mobileNumber: `+${shortPhone}` },
        { alternateMobile: normalizedPhone },
        { alternateMobile: shortPhone },
        { alternateMobile: `+${shortPhone}` }
      ]
    }).select('did fullName mobileNumber alternateMobile alternateEmail vaultStatus');

    if (!user) {
      return res.json({
        found: false,
        hasVault: false,
        message: 'No vault found for this phone number'
      });
    }

    // Log the lookup
    await AccessHistory.create({
      historyId: generateRandomToken(),
      userId: user._id,
      did: user.did,
      action: 'telecom_lookup',
      actor: {
        type: 'third_party',
        actorId: req.telecomInfo.apiKey,
        actorName: req.telecomInfo.companyName
      },
      resource: {
        resourceType: 'user_identity',
        resourceId: user._id.toString(),
        resourceName: 'Telecom Identity Lookup'
      },
      result: 'success',
      details: {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });

    res.json({
      found: true,
      hasVault: true,
      did: user.did,
      fullName: user.fullName,
      hasAlternateMobile: !!user.alternateMobile,
      hasAlternateEmail: !!user.alternateEmail,
      vaultStatus: user.vaultStatus,
      message: 'Vault found'
    });

  } catch (error) {
    console.error('Telecom lookup error:', error);
    res.status(500).json({ found: false, message: 'Lookup failed', error: error.message });
  }
});

// 2. Send OTP to alternate number for verification
router.post('/send-otp', telecomAuth, async (req, res) => {
  try {
    const { did, contactMethod } = req.body; // contactMethod: 'alternateMobile' or 'email'

    if (!did) {
      return res.status(400).json({ message: 'DID required' });
    }

    const user = await User.findOne({ did });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.vaultStatus !== 'active') {
      return res.status(403).json({ message: 'Vault is not active' });
    }

    // Check if alternate contact exists
    const targetContact = contactMethod === 'alternateEmail' ? user.alternateEmail : user.alternateMobile;
    if (!targetContact) {
      return res.status(400).json({
        message: `No ${contactMethod === 'alternateEmail' ? 'alternate email' : 'alternate mobile'} registered in vault`
      });
    }

    // Send OTP via Twilio Verify
    try {
      if (!twilioVerifySid) {
        return res.status(500).json({ message: 'SMS service not configured' });
      }

      const toNumber = targetContact.startsWith('+') ? targetContact : `+91${targetContact}`;
      await twilioClient.verify.v2.services(twilioVerifySid)
        .verifications
        .create({ to: toNumber, channel: 'sms' });

    } catch (smsError) {
      console.error('Twilio Verify error:', smsError.message);
      return res.status(500).json({ message: 'Failed to send OTP' });
    }

    // Log the OTP request
    await AccessHistory.create({
      historyId: generateRandomToken(),
      userId: user._id,
      did: user.did,
      action: 'telecom_otp_request',
      actor: {
        type: 'third_party',
        actorId: req.telecomInfo.apiKey,
        actorName: req.telecomInfo.companyName
      },
      resource: {
        resourceType: 'user_identity',
        resourceId: user._id.toString(),
        resourceName: 'SIM Recovery OTP'
      },
      result: 'success',
      details: {
        contactMethod,
        ipAddress: req.ip
      }
    });

    res.json({
      message: 'OTP sent successfully',
      contactMethod,
      contactMasked: targetContact.replace(/\d(?=\d{4})/g, '*')
    });

  } catch (error) {
    console.error('Telecom OTP error:', error);
    res.status(500).json({ message: 'Failed to send OTP', error: error.message });
  }
});

// 3. Verify OTP and confirm identity
router.post('/verify-otp', telecomAuth, async (req, res) => {
  try {
    const { did, otp, contactMethod } = req.body;

    if (!did || !otp) {
      return res.status(400).json({ message: 'DID and OTP required' });
    }

    const user = await User.findOne({ did });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const targetContact = contactMethod === 'alternateEmail' ? user.alternateEmail : user.alternateMobile;
    if (!targetContact) {
      return res.status(400).json({ message: 'No alternate contact found' });
    }

    // Verify OTP via Twilio
    let twilioCheck;
    try {
      const toNumber = targetContact.startsWith('+') ? targetContact : `+91${targetContact}`;
      twilioCheck = await twilioClient.verify.v2.services(twilioVerifySid)
        .verificationChecks
        .create({ to: toNumber, code: otp });
    } catch (verifyError) {
      console.error('Twilio Verify check error:', verifyError.message);
      return res.status(400).json({ verified: false, message: 'OTP verification failed' });
    }

    if (!twilioCheck.valid) {
      return res.status(400).json({ verified: false, message: 'Invalid OTP' });
    }

    // Get verified documents summary
    const verifiedDocs = await Document.find({
      did: user.did,
      status: 'verified'
    }).select('documentType documentName status');

    // Log successful verification
    await AccessHistory.create({
      historyId: generateRandomToken(),
      userId: user._id,
      did: user.did,
      action: 'telecom_identity_verified',
      actor: {
        type: 'third_party',
        actorId: req.telecomInfo.apiKey,
        actorName: req.telecomInfo.companyName
      },
      resource: {
        resourceType: 'user_identity',
        resourceId: user._id.toString(),
        resourceName: 'SIM Recovery Verified'
      },
      result: 'success',
      details: {
        contactMethod,
        verifiedDocuments: verifiedDocs.map(d => d.documentType),
        ipAddress: req.ip
      }
    });

    res.json({
      verified: true,
      did: user.did,
      fullName: user.fullName,
      mobileNumber: user.mobileNumber,
      verifiedDocuments: verifiedDocs.map(d => ({
        type: d.documentType,
        name: d.documentName,
        status: d.status
      })),
      message: 'Identity verified successfully'
    });

  } catch (error) {
    console.error('Telecom OTP verify error:', error);
    res.status(500).json({ verified: false, message: 'Verification failed', error: error.message });
  }
});

// 4. Log SIM action (block/replace) to blockchain
router.post('/sim-action', telecomAuth, async (req, res) => {
  try {
    const { did, action, reason, oldNumber, newNumber } = req.body;

    if (!did || !action) {
      return res.status(400).json({ message: 'DID and action required' });
    }

    if (!['block', 'replace', 'suspend'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action. Must be block, replace, or suspend' });
    }

    const user = await User.findOne({ did });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Create blockchain ledger entry
    const ledgerEntry = await BlockchainLedger.addBlock({
      transactionType: 'telecom_sim_action',
      userDid: did,
      documentType: 'identity_verification',
      documentHash: '',
      verifierIds: [req.telecomInfo.companyName],
      verdict: action === 'block' ? 'blocked' : action === 'replace' ? 'replaced' : 'suspended',
      metadata: {
        telecomCompany: req.telecomInfo.companyName,
        action,
        reason: reason || 'User requested SIM recovery',
        oldNumber: oldNumber || user.mobileNumber,
        newNumber: newNumber || null,
        timestamp: new Date()
      }
    });

    // Log the action
    await AccessHistory.create({
      historyId: generateRandomToken(),
      userId: user._id,
      did: user.did,
      action: `telecom_sim_${action}`,
      actor: {
        type: 'third_party',
        actorId: req.telecomInfo.apiKey,
        actorName: req.telecomInfo.companyName
      },
      resource: {
        resourceType: 'sim_card',
        resourceId: oldNumber || user.mobileNumber,
        resourceName: `SIM ${action} via Digital Vault`
      },
      result: 'success',
      details: {
        reason,
        newNumber,
        blockchainHash: ledgerEntry.hash,
        ipAddress: req.ip
      }
    });

    res.json({
      success: true,
      action,
      blockchainHash: ledgerEntry.hash,
      did,
      message: `SIM ${action} logged successfully on blockchain`
    });

  } catch (error) {
    console.error('Telecom SIM action error:', error);
    res.status(500).json({ success: false, message: 'Action failed', error: error.message });
  }
});

module.exports = router;
