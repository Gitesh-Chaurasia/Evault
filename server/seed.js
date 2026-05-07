const mongoose = require('mongoose');
const User = require('./models/User');
const BlockchainLedger = require('./models/BlockchainLedger');
require('dotenv').config();

// Seed database with initial admin user
async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/digital-vault', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ isAdmin: true });
    if (existingAdmin) {
      console.log('Admin user already exists. Skipping admin creation.');
    } else {
      // Create admin user
      const admin = new User({
        did: User.generateDID(),
        mobileNumber: '9999999999',
        aadharNumber: 'ADMIN-0000',
        email: 'admin@digitalvault.com',
        password: 'admin123',
        fullName: 'System Administrator',
        dateOfBirth: new Date('1990-01-01'),
        isAdmin: true,
        isVerifier: true,
        isVerified: true,
        vaultStatus: 'active'
      });
      await admin.save();
      console.log('Admin user created successfully');
      console.log('Email: admin@digitalvault.com');
      console.log('Password: admin123');
      console.log('DID:', admin.did);
    }

    // Create a test verifier
    const existingVerifier = await User.findOne({ email: 'verifier@digitalvault.com' });
    if (existingVerifier) {
      console.log('Verifier user already exists. Skipping verifier creation.');
    } else {
      const verifier = new User({
        did: User.generateDID(),
        mobileNumber: '8888888888',
        aadharNumber: 'VERIFIER-0000',
        email: 'verifier@digitalvault.com',
        password: 'verifier123',
        fullName: 'Test Verifier',
        dateOfBirth: new Date('1995-01-01'),
        isAdmin: false,
        isVerifier: true,
        isVerified: true,
        vaultStatus: 'active'
      });
      await verifier.save();
      console.log('Verifier user created successfully');
      console.log('Email: verifier@digitalvault.com');
      console.log('Password: verifier123');
      console.log('DID:', verifier.did);
    }

    // Create genesis block for blockchain (skip for now)
    const existingGenesis = await BlockchainLedger.findOne({ blockIndex: 0 });
    if (existingGenesis) {
      console.log('Genesis block already exists. Skipping genesis block creation.');
    } else {
      console.log('Skipping genesis block creation (will be created on first transaction)');
    }

    console.log('\nDatabase seeding completed successfully!');
    console.log('\nYou can now login with:');
    console.log('Admin: admin@digitalvault.com / admin123');
    console.log('Verifier: verifier@digitalvault.com / verifier123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
