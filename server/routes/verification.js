const express = require('express');
const router = express.Router();
const Document = require('../models/Document');
const VerificationRequest = require('../models/VerificationRequest');
const AccessHistory = require('../models/AccessHistory');
const BlockchainLedger = require('../models/BlockchainLedger');
const { auth, adminAuth } = require('../middleware/auth');
const { generateRandomToken } = require('../utils/encryption');
const crypto = require('crypto');

// Create verification request (distributed to random verifiers)
router.post('/request/:documentId', auth, async (req, res) => {
  try {
    const { documentId } = req.params;
    
    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'pending'
    });

    if (!document) {
      return res.status(404).json({ message: 'Document not found or already verified' });
    }

    // Generate unique request ID
    const requestId = `VR-${Date.now()}-${generateRandomToken(8)}`;

    // Get random verifiers (simulating blockchain distribution)
    const verifiers = await getRandomVerifiers(3); // Get 3 random verifiers

    const verificationRequest = new VerificationRequest({
      requestId,
      userId: req.user._id,
      did: req.user.did,
      documentId: document._id,
      documentType: document.documentType,
      status: 'assigned',
      assignedVerifiers: verifiers.map(v => ({
        verifierId: v._id,
        assignedAt: new Date(),
        verdict: 'pending'
      })),
      consensus: {
        totalVerifiers: verifiers.length,
        approvals: 0,
        rejections: 0,
        consensusReached: false
      }
    });

    await verificationRequest.save();

    // Log verification request
    await AccessHistory.create({
      historyId: generateRandomToken(),
      userId: req.user._id,
      did: req.user.did,
      action: 'verification_request',
      actor: {
        type: 'user',
        actorId: req.user._id.toString(),
        actorName: req.user.fullName
      },
      resource: {
        resourceType: 'verification_request',
        resourceId: requestId,
        resourceName: document.documentName
      },
      details: {
        documentType: document.documentType,
        assignedVerifiers: verifiers.map(v => v._id.toString()),
        ipAddress: req.ip
      }
    });

    // Emit socket events to assigned verifiers
    const io = req.app.get('io');
    verifiers.forEach(verifier => {
      io.to(verifier._id.toString()).emit('new_verification_request', {
        requestId,
        documentType: document.documentType,
        documentName: document.documentName,
        userDid: req.user.did
      });
    });

    res.json({
      message: 'Verification request distributed to verifiers',
      requestId,
      assignedVerifiers: verifiers.length,
      status: 'assigned'
    });
  } catch (error) {
    console.error('Verification request error:', error);
    res.status(500).json({ message: 'Failed to create verification request', error: error.message });
  }
});

// Get pending verification requests for verifiers
router.get('/pending', adminAuth, async (req, res) => {
  try {
    const pendingRequests = await VerificationRequest.find({
      'assignedVerifiers.verifierId': req.user._id,
      'assignedVerifiers.verdict': 'pending',
      status: { $in: ['assigned', 'in_review'] }
    })
    .populate('documentId', 'documentName documentType metadata')
    .populate('userId', 'fullName did')
    .sort({ createdAt: -1 });

    res.json({ pendingRequests });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch pending requests', error: error.message });
  }
});

// Submit verifier decision
router.post('/verdict/:requestId', adminAuth, async (req, res) => {
  try {
    const { requestId } = req.params;
    const { verdict, notes } = req.body; // verdict: 'approved' or 'rejected'

    if (!['approved', 'rejected'].includes(verdict)) {
      return res.status(400).json({ message: 'Invalid verdict. Must be approved or rejected' });
    }

    const verificationRequest = await VerificationRequest.findOne({ requestId });

    if (!verificationRequest) {
      return res.status(404).json({ message: 'Verification request not found' });
    }

    // Find the verifier's entry in assignedVerifiers
    const verifierEntry = verificationRequest.assignedVerifiers.find(
      v => v.verifierId.toString() === req.user._id.toString()
    );

    if (!verifierEntry) {
      return res.status(403).json({ message: 'You are not assigned to this verification request' });
    }

    if (verifierEntry.verdict !== 'pending') {
      return res.status(400).json({ message: 'You have already submitted a verdict for this request' });
    }

    // Update verifier's verdict
    verifierEntry.verdict = verdict;
    verifierEntry.reviewedAt = new Date();
    verifierEntry.notes = notes || '';

    // Update consensus counts
    if (verdict === 'approved') {
      verificationRequest.consensus.approvals += 1;
    } else {
      verificationRequest.consensus.rejections += 1;
    }

    // Check if consensus is reached (simple majority)
    const totalVerdicts = verificationRequest.consensus.approvals + verificationRequest.consensus.rejections;
    const requiredApprovals = Math.ceil(verificationRequest.consensus.totalVerifiers / 2);

    if (verificationRequest.consensus.approvals >= requiredApprovals) {
      verificationRequest.consensus.consensusReached = true;
      verificationRequest.status = 'verified';
      verificationRequest.completedAt = new Date();

      // Update document status to verified
      await Document.findByIdAndUpdate(verificationRequest.documentId, {
        status: 'verified',
        verificationDetails: {
          verifiedBy: req.user._id,
          verifierName: req.user.fullName,
          verifiedAt: new Date(),
          verificationNotes: notes
        }
      });

      // Add to blockchain ledger
      await addToBlockchain(verificationRequest, 'verified');

      // Log successful verification
      await AccessHistory.create({
        historyId: generateRandomToken(),
        userId: verificationRequest.userId,
        did: verificationRequest.did,
        action: 'document_verified',
        actor: {
          type: 'admin',
          actorId: req.user._id.toString(),
          actorName: req.user.fullName
        },
        resource: {
          resourceType: 'document',
          resourceId: verificationRequest.documentId.toString(),
          resourceName: 'Verified Document'
        },
        result: 'success'
      });

    } else if (totalVerdicts === verificationRequest.consensus.totalVerifiers) {
      // All verifiers have voted but no consensus
      verificationRequest.consensus.consensusReached = true;
      verificationRequest.status = 'rejected';
      verificationRequest.completedAt = new Date();

      // Update document status to rejected
      await Document.findByIdAndUpdate(verificationRequest.documentId, {
        status: 'rejected'
      });

      // Log rejection
      await AccessHistory.create({
        historyId: generateRandomToken(),
        userId: verificationRequest.userId,
        did: verificationRequest.did,
        action: 'document_rejected',
        actor: {
          type: 'admin',
          actorId: req.user._id.toString(),
          actorName: req.user.fullName
        },
        resource: {
          resourceType: 'document',
          resourceId: verificationRequest.documentId.toString(),
          resourceName: 'Rejected Document'
        },
        result: 'failure'
      });
    } else {
      verificationRequest.status = 'in_review';
    }

    await verificationRequest.save();

    // Notify user about the verdict
    const io = req.app.get('io');
    io.to(verificationRequest.userId.toString()).emit('verification_update', {
      requestId,
      status: verificationRequest.status,
      documentType: verificationRequest.documentType,
      verdict: verdict
    });

    res.json({
      message: 'Verdict submitted successfully',
      status: verificationRequest.status,
      consensus: verificationRequest.consensus
    });
  } catch (error) {
    console.error('Verdict submission error:', error);
    res.status(500).json({ message: 'Failed to submit verdict', error: error.message });
  }
});

// Get verification status for user's documents
router.get('/status', auth, async (req, res) => {
  try {
    const verificationRequests = await VerificationRequest.find({
      userId: req.user._id
    })
    .populate('documentId', 'documentName documentType status')
    .sort({ createdAt: -1 });

    res.json({ verificationRequests });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch verification status', error: error.message });
  }
});

// Helper function to get random verifiers
async function getRandomVerifiers(count) {
  const User = require('../models/User');
  const verifiers = await User.aggregate([
    { $match: { isVerifier: true } },
    { $sample: { size: count } }
  ]);
  return verifiers;
}

// Helper function to add verification to blockchain
async function addToBlockchain(verificationRequest, verdict) {
  try {
    const ledgerEntry = await BlockchainLedger.addBlock({
      transactionType: 'verification',
      userDid: verificationRequest.did,
      documentType: verificationRequest.documentType,
      documentHash: '', // Could add document hash here
      verifierIds: verificationRequest.assignedVerifiers.map(v => v.verifierId.toString()),
      verdict: verdict,
      metadata: {
        requestId: verificationRequest.requestId,
        approvals: verificationRequest.consensus.approvals,
        rejections: verificationRequest.consensus.rejections
      }
    });

    // Update verification request with blockchain record
    await VerificationRequest.findByIdAndUpdate(verificationRequest._id, {
      'blockchainRecord.blockHash': ledgerEntry.hash,
      'blockchainRecord.transactionHash': ledgerEntry._id.toString(),
      'blockchainRecord.recordedAt': new Date()
    });

    return ledgerEntry;
  } catch (error) {
    console.error('Blockchain recording error:', error);
    throw error;
  }
}

module.exports = router;
