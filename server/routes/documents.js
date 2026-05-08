const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Document = require('../models/Document');
const VerificationRequest = require('../models/VerificationRequest');
const AccessHistory = require('../models/AccessHistory');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { encrypt, hashDocument, generateRandomToken } = require('../utils/encryption');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, PNG) and PDF files are allowed'));
    }
  }
});

// Get all documents for current user
router.get('/', auth, async (req, res) => {
  try {
    const documents = await Document.find({ userId: req.user._id })
      .select('-encryptedData -encryptionKey') // Don't return sensitive data
      .sort({ createdAt: -1 });

    res.json({ documents });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch documents', error: error.message });
  }
});

// Upload new document
router.post('/upload', auth, upload.single('document'), async (req, res) => {
  try {
    const { documentType, documentName } = req.body;

    console.log('Upload request received:', { documentType, documentName, file: req.file ? req.file.originalname : 'no file' });

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    if (!documentType || !documentName) {
      return res.status(400).json({ message: 'Document type and name are required' });
    }

    // Read file and encrypt it
    const fileBuffer = fs.readFileSync(req.file.path);
    const fileContent = fileBuffer.toString('base64');
    const encrypted = encrypt(fileContent);
    const documentHash = hashDocument(fileBuffer);

    // Create document record
    const relativePath = `/uploads/${path.basename(req.file.path)}`;
    const document = new Document({
      userId: req.user._id,
      did: req.user.did,
      documentType,
      documentName,
      fileUrl: relativePath,
      encryptedData: encrypted.encryptedData,
      encryptionKey: encrypted.iv,
      documentHash,
      status: 'pending',
      metadata: {
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        uploadDate: new Date()
      }
    });

    await document.save();

    // Log document upload
    await AccessHistory.create({
      historyId: generateRandomToken(),
      userId: req.user._id,
      did: req.user.did,
      action: 'document_upload',
      actor: {
        type: 'user',
        actorId: req.user._id.toString(),
        actorName: req.user.fullName
      },
      resource: {
        resourceType: 'document',
        resourceId: document._id.toString(),
        resourceName: documentName
      },
      details: {
        documentType,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    io.to(req.user._id.toString()).emit('document_uploaded', {
      documentId: document._id,
      documentType,
      documentName,
      status: 'pending'
    });

    res.status(201).json({
      message: 'Document uploaded successfully',
      document: {
        id: document._id,
        documentType,
        documentName,
        status: 'pending',
        uploadDate: document.metadata.uploadDate
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Failed to upload document', error: error.message });
  }
});

// Get documents by status (pending/verified)
router.get('/status/:status', auth, async (req, res) => {
  try {
    const { status } = req.params;
    
    if (!['pending', 'verified', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const documents = await Document.find({
      userId: req.user._id,
      status
    }).select('-encryptedData -encryptionKey').sort({ createdAt: -1 });

    res.json({ documents });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch documents', error: error.message });
  }
});

// Request verification for a document
router.post('/request-verification/:documentId', auth, async (req, res) => {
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

    // Get 2 random verifiers (blockchain-style distributed verification)
    const verifiers = await User.aggregate([
      { $match: { isVerifier: true } },
      { $sample: { size: 2 } }
    ]);

    // Create verification request
    const verificationRequest = new VerificationRequest({
      requestId,
      userId: req.user._id,
      did: req.user.did,
      documentId: document._id,
      documentType: document.documentType,
      status: 'assigned',
      assignedVerifiers: verifiers.map(v => ({
        verifierId: v._id,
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
        resourceType: 'document',
        resourceId: document._id.toString(),
        resourceName: document.documentName
      }
    });

    res.json({
      message: 'Verification request submitted successfully',
      document: {
        id: document._id,
        documentType: document.documentType,
        documentName: document.documentName,
        status: 'pending'
      }
    });
  } catch (error) {
    console.error('Verification request error:', error);
    res.status(500).json({ message: 'Failed to request verification', error: error.message });
  }
});

// Delete document (only if pending)
router.delete('/:documentId', auth, async (req, res) => {
  try {
    const { documentId } = req.params;
    
    const document = await Document.findOne({
      _id: documentId,
      userId: req.user._id,
      status: 'pending' // Only allow deletion of pending documents
    });

    if (!document) {
      return res.status(404).json({ 
        message: 'Document not found or cannot be deleted (verified documents cannot be deleted)' 
      });
    }

    // Delete file from disk
    if (fs.existsSync(document.fileUrl)) {
      fs.unlinkSync(document.fileUrl);
    }

    await Document.findByIdAndDelete(documentId);

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete document', error: error.message });
  }
});

module.exports = router;
