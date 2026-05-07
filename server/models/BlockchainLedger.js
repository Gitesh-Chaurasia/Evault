const mongoose = require('mongoose');
const crypto = require('crypto');

const blockchainLedgerSchema = new mongoose.Schema({
  blockIndex: {
    type: Number,
    required: true,
    unique: true
  },
  previousHash: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  data: {
    transactionType: {
      type: String,
      required: true,
      enum: ['verification', 'document_upload', 'access_granted', 'admin_action', 'third_party_query']
    },
    userDid: {
      type: String,
      required: true
    },
    documentType: {
      type: String,
      required: true
    },
    documentHash: {
      type: String,
      required: true
    },
    verifierIds: [{
      type: String
    }],
    verdict: {
      type: String,
      enum: ['verified', 'rejected', 'pending']
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  hash: {
    type: String,
    required: true
  },
  nonce: {
    type: Number,
    default: 0
  },
  merkleRoot: {
    type: String,
    required: true
  }
});

// Method to calculate block hash
blockchainLedgerSchema.methods.calculateHash = function() {
  return crypto
    .createHash('sha256')
    .update(
      this.blockIndex +
      this.previousHash +
      this.timestamp +
      JSON.stringify(this.data) +
      this.nonce
    )
    .digest('hex');
};

// Static method to create genesis block
blockchainLedgerSchema.statics.createGenesisBlock = async function() {
  const genesisBlock = new this({
    blockIndex: 0,
    previousHash: '0',
    timestamp: new Date(),
    data: {
      transactionType: 'genesis',
      userDid: 'genesis',
      documentType: 'genesis',
      documentHash: 'genesis',
      verifierIds: [],
      verdict: 'verified',
      metadata: { message: 'Genesis Block' }
    },
    hash: '',
    nonce: 0,
    merkleRoot: '0'
  });
  
  genesisBlock.hash = genesisBlock.calculateHash();
  return await genesisBlock.save();
};

// Static method to add new block
blockchainLedgerSchema.statics.addBlock = async function(data) {
  const latestBlock = await this.findOne().sort({ blockIndex: -1 });
  const previousHash = latestBlock ? latestBlock.hash : '0';
  const blockIndex = latestBlock ? latestBlock.blockIndex + 1 : 0;
  
  const newBlock = new this({
    blockIndex,
    previousHash,
    data,
    hash: '',
    merkleRoot: crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex')
  });
  
  newBlock.hash = newBlock.calculateHash();
  return await newBlock.save();
};

// Verify blockchain integrity
blockchainLedgerSchema.statics.verifyChain = async function() {
  const blocks = await this.find().sort({ blockIndex: 1 });
  
  for (let i = 1; i < blocks.length; i++) {
    const currentBlock = blocks[i];
    const previousBlock = blocks[i - 1];
    
    if (currentBlock.hash !== currentBlock.calculateHash()) {
      return false;
    }
    
    if (currentBlock.previousHash !== previousBlock.hash) {
      return false;
    }
  }
  
  return true;
};

module.exports = mongoose.model('BlockchainLedger', blockchainLedgerSchema);
