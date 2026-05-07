# Digital Vault - Zero-Knowledge Identity Verification System

A secure digital vault platform that enables users to store documents securely and verify their identity without sharing personal data using zero-knowledge proofs and blockchain-inspired distributed verification.

## Features

### Core Features
- **Digital Vault**: Secure document storage with military-grade encryption
- **Unique DID (Digital Identifier)**: Each user gets a unique identity identifier
- **Zero-Knowledge Verification**: Verify credentials without revealing actual data
- **Blockchain-Based Verification**: Distributed admin system with consensus mechanism
- **Access History Tracking**: Complete audit trail of all activities
- **Multi-Factor Authentication**: 2FA support with TOTP

### Technical Features
- AES-256 encryption for document storage
- Distributed verification system with random admin assignment
- Blockchain-like ledger for immutable record keeping
- Real-time updates with Socket.io
- RESTful API with comprehensive endpoints
- React TypeScript frontend with modern UI

## Tech Stack

### Frontend
- React 18 with TypeScript
- React Router for navigation
- Axios for API calls
- Modern CSS with inline styles

### Backend
- Node.js with Express
- MongoDB with Mongoose
- Socket.io for real-time communication
- JWT authentication
- AES-256 encryption
- Multer for file uploads

### Security
- Helmet.js for security headers
- Express rate limiting
- Password hashing with bcrypt
- JWT token authentication
- 2FA with speakeasy

## Project Structure

```
digital-vault/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   └── utils/          # Utility functions
├── server/                 # Node.js backend
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── middleware/        # Express middleware
│   ├── utils/             # Utility functions
│   ├── uploads/           # File upload directory
│   └── .env               # Environment variables
└── package.json           # Root package file
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd digital-vault
```

### 2. Install Dependencies

#### Backend
```bash
cd server
npm install
```

#### Frontend
```bash
cd ../client
npm install
```

### 3. Environment Configuration

Create a `.env` file in the `server` directory with the following variables:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/digital-vault
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000

# Email Configuration (for OTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Twilio Configuration (for SMS OTP)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number

# Encryption
ENCRYPTION_KEY=your-32-character-encryption-key-here
```

### 4. Database Setup

Ensure MongoDB is running on your system:

```bash
# On Windows
net start MongoDB

# On macOS/Linux
sudo systemctl start mongod
```

Or use MongoDB Atlas for cloud database.

### 5. Create an Admin User

You'll need to create an admin user to access the admin dashboard. This can be done through the MongoDB shell or by temporarily modifying the registration route.

### 6. Run the Application

#### Development Mode (Both Frontend and Backend)
```bash
cd ..
npm run dev
```

This will start both the backend (port 5000) and frontend (port 3000) concurrently.

#### Separate Development

**Backend:**
```bash
cd server
npm run dev
```

**Frontend:**
```bash
cd client
npm start
```

### 7. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- API Documentation: See routes in `server/routes/`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user and create vault
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-2fa` - Verify 2FA code
- `POST /api/auth/setup-2fa` - Setup 2FA
- `POST /api/auth/enable-2fa` - Enable 2FA
- `GET /api/auth/me` - Get current user

### Documents
- `GET /api/documents` - Get all user documents
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/status/:status` - Get documents by status
- `POST /api/documents/request-verification/:documentId` - Request verification
- `DELETE /api/documents/:documentId` - Delete document

### Verification
- `POST /api/verification/request/:documentId` - Create verification request
- `GET /api/verification/pending` - Get pending verification requests (admin)
- `POST /api/verification/verdict/:requestId` - Submit verdict (admin)
- `GET /api/verification/status` - Get verification status

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/verification-requests` - Get all verification requests
- `GET /api/admin/blockchain` - Get blockchain ledger
- `GET /api/admin/users` - Get all users
- `POST /api/admin/add-verifier` - Add new verifier

### Access History
- `GET /api/access-history` - Get user's access history
- `GET /api/access-history/action/:actionType` - Get specific action history

### Third-Party Query (Zero-Knowledge)
- `POST /api/query/verify` - Verify multiple documents
- `GET /api/query/verify/:did/:documentType` - Verify single document
- `GET /api/query/stats/:did` - Get verification statistics

## How to Use

### For Users

1. **Create Vault**: Register with mobile number, Aadhar number, and email
2. **Upload Documents**: Upload documents (Aadhar, PAN, etc.) to your vault
3. **Request Verification**: Submit documents for admin verification
4. **Track Status**: Monitor verification status in the vault
5. **Share DID**: Share your unique DID with third parties for verification

### For Verifiers/Admins

1. **Access Dashboard**: Login as admin/verifier
2. **Review Requests**: View assigned verification requests
3. **Submit Verdict**: Approve or reject documents
4. **Monitor Blockchain**: View blockchain ledger for transparency
5. **Manage Users**: View user statistics and manage verifiers

### For Third-Party Applications

Use the query API to verify user credentials without accessing actual data:

```bash
# Verify multiple documents
curl -X POST http://localhost:5000/api/query/verify \
  -H "Content-Type: application/json" \
  -H "x-app-name: MyApplication" \
  -d '{
    "did": "did:vault:abc123...",
    "documentTypes": ["aadhar", "pan"]
  }'

# Verify single document
curl http://localhost:5000/api/query/verify/did:vault:abc123.../aadhar
```

## Security Features

1. **Encryption**: All documents are encrypted using AES-256
2. **Zero-Knowledge**: Third parties only receive verification status, not actual data
3. **Blockchain**: Immutable ledger for all verification transactions
4. **Access Control**: Role-based access control (user, verifier, admin)
5. **Audit Trail**: Complete access history tracking
6. **Rate Limiting**: API rate limiting to prevent abuse
7. **Multi-Factor**: Optional 2FA for enhanced security

## Testing

To test the application:

1. Register a new user account
2. Upload a test document
3. Request verification
4. Login as admin to approve/reject documents
5. Test third-party verification using the query API

## API Key Configuration

For OTP functionality (email and SMS), you need to configure:

### Email OTP (Optional)
- Set up SMTP credentials in `.env`
- Currently using nodemailer for email sending

### SMS OTP (Optional)
- Set up Twilio credentials in `.env`
- Currently using Twilio for SMS sending

**Note**: For development/testing, you can test without OTP by temporarily modifying the authentication logic.

## Production Deployment

1. Update environment variables with production values
2. Use a production MongoDB instance (MongoDB Atlas recommended)
3. Set up proper SSL/TLS certificates
4. Configure CORS for your domain
5. Set up proper logging and monitoring
6. Use a process manager like PM2 for the backend
7. Build the frontend for production: `npm run build`
8. Serve the built frontend with a web server like Nginx

## Future Enhancements

- Integration with actual blockchain networks (Ethereum, Polygon)
- Biometric authentication
- Mobile application
- Document OCR and auto-extraction
- Integration with government verification systems
- Advanced analytics dashboard
- Multi-language support

## License

MIT License

## Support

For issues and questions, please open an issue on the repository.

## Acknowledgments

- Zero-knowledge proof concepts
- Blockchain technology
- Digital identity standards (W3C DID)
