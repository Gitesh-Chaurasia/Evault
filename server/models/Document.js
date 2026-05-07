const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  did: {
    type: String,
    required: true
  },
  documentType: {
    type: String,
    required: true,
    enum: [
      'aadhar',
      'pan',
      'driving_license',
      'passport',
      'voter_id',
      'birth_certificate',
      'marksheet_10th',
      'marksheet_12th',
      'degree_certificate',
      'other'
    ]
  },
  documentName: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  encryptedData: {
    type: String,
    required: true
  },
  encryptionKey: {
    type: String,
    required: true
  },
  documentHash: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verificationDetails: {
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    verifierName: {
      type: String,
      default: null
    },
    verifiedAt: {
      type: Date,
      default: null
    },
    verificationNotes: {
      type: String,
      default: null
    }
  },
  metadata: {
    fileSize: Number,
    mimeType: String,
    uploadDate: {
      type: Date,
      default: Date.now
    }
  },
  accessPermissions: {
    type: [String],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for quick lookups
documentSchema.index({ userId: 1, documentType: 1 });
documentSchema.index({ did: 1 });

module.exports = mongoose.model('Document', documentSchema);
