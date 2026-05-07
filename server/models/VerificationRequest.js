const mongoose = require('mongoose');

const verificationRequestSchema = new mongoose.Schema({
  requestId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  did: {
    type: String,
    required: true
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  documentType: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'in_review', 'verified', 'rejected'],
    default: 'pending'
  },
  assignedVerifiers: [{
    verifierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    verdict: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    reviewedAt: {
      type: Date,
      default: null
    },
    notes: {
      type: String,
      default: null
    }
  }],
  consensus: {
    totalVerifiers: {
      type: Number,
      default: 3
    },
    approvals: {
      type: Number,
      default: 0
    },
    rejections: {
      type: Number,
      default: 0
    },
    consensusReached: {
      type: Boolean,
      default: false
    }
  },
  blockchainRecord: {
    blockHash: {
      type: String,
      default: null
    },
    transactionHash: {
      type: String,
      default: null
    },
    recordedAt: {
      type: Date,
      default: null
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date,
    default: null
  }
});

verificationRequestSchema.index({ userId: 1, status: 1 });
verificationRequestSchema.index({ did: 1 });

module.exports = mongoose.model('VerificationRequest', verificationRequestSchema);
