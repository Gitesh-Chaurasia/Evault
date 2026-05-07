const mongoose = require('mongoose');

const accessHistorySchema = new mongoose.Schema({
  historyId: {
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
  action: {
    type: String,
    required: true,
    enum: [
      'document_upload',
      'verification_request',
      'document_verified',
      'document_rejected',
      'third_party_query',
      'admin_access',
      'vault_created',
      'login',
      'logout',
      'two_factor_enabled',
      'two_factor_disabled'
    ]
  },
  actor: {
    type: {
      type: String,
      enum: ['user', 'admin', 'system', 'third_party'],
      required: true
    },
    actorId: {
      type: String,
      required: true
    },
    actorName: {
      type: String,
      default: null
    }
  },
  resource: {
    resourceType: {
      type: String,
      enum: ['document', 'vault', 'verification_request', 'user_profile'],
      required: true
    },
    resourceId: {
      type: String,
      required: true
    },
    resourceName: {
      type: String,
      default: null
    }
  },
  details: {
    ipAddress: {
      type: String,
      default: null
    },
    userAgent: {
      type: String,
      default: null
    },
    location: {
      type: String,
      default: null
    },
    additionalInfo: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  result: {
    type: String,
    enum: ['success', 'failure', 'pending', 'blocked'],
    default: 'success'
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  blockchainHash: {
    type: String,
    default: null
  }
});

// Index for quick lookups by user and timestamp
accessHistorySchema.index({ userId: 1, timestamp: -1 });
accessHistorySchema.index({ did: 1 });
accessHistorySchema.index({ action: 1 });

module.exports = mongoose.model('AccessHistory', accessHistorySchema);
