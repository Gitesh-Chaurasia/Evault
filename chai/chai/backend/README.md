# SIM Agentic Platform - FastAPI Backend

FastAPI backend for the SIM Agentic Platform with fraud detection and user verification capabilities.

## Features

### 🔐 Security & Fraud Detection
- **Fraud Detection System**: Automatically flags users after 2 failed verification attempts within 24 hours
- **Verification Logging**: Tracks all attempts with IP addresses and user agents
- **Rate Limiting**: Prevents brute force attacks
- **Secure Authentication**: Bearer token authentication for API endpoints

### 📊 Database Integration
- **SQLite Database**: Lightweight, file-based database
- **User Management**: Complete user profiles with verification data
- **Audit Trail**: Complete log of verification attempts
- **Sample Data**: Pre-populated with test users

## API Endpoints

### POST /verify_recovery_number
Verifies alternate number against database with fraud detection.

**Request Body:**
```json
{
    "phone_number": "+1234567890",
    "alternate_number_input": "+0987654321",
    "ip_address": "192.168.1.1",
    "user_agent": "Mozilla/5.0..."
}
```

**Responses:**

**Success (200):**
```json
{
    "status": "SUCCESS",
    "message": "Alternate number verified successfully",
    "user_data": {
        "id": 1,
        "name": "John Doe",
        "phone_number": "+1234567890",
        "email": "john.doe@example.com",
        "alternate_number": "+0987654321",
        "digital_identifier": "A1B2C3D4E5F6"
    }
}
```

**Failed (200):**
```json
{
    "status": "FAILED",
    "message": "Alternate number does not match our records. 1 attempt(s) remaining.",
    "attempt_count": 1
}
```

**Fraud Flag (200):**
```json
{
    "status": "FRAUD_FLAG",
    "message": "Multiple verification failures detected. Request blocked for security reasons.",
    "attempt_count": 2
}
```

### GET /user/{phone_number}
Retrieves user information by phone number.

### GET /fraud_status/{phone_number}
Returns fraud detection status for a phone number.

### DELETE /clear_attempts/{phone_number}
Clears verification attempts (admin function).

## Setup Instructions

### Prerequisites
- Python 3.8+
- pip package manager

### Installation

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Run the server**
   ```bash
   python main.py
   ```

The API will be available at `http://localhost:8000`

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone_number TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    alternate_number TEXT NOT NULL,
    digital_identifier TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Verification Attempts Table
```sql
CREATE TABLE verification_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone_number TEXT NOT NULL,
    alternate_number_input TEXT NOT NULL,
    attempt_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    success BOOLEAN DEFAULT FALSE,
    ip_address TEXT,
    user_agent TEXT
);
```

## Fraud Detection Logic

The system implements the following fraud detection rules:

1. **Time Window**: Monitors attempts within 24 hours
2. **Failure Threshold**: Flags after 2 failed attempts
3. **Automatic Blocking**: Returns FRAUD_FLAG status
4. **Attempt Logging**: Records IP, user agent, and timestamp
5. **Rate Limiting**: Prevents unlimited attempts

## Test Data

The system comes with pre-populated test users:

| Name | Phone Number | Email | Alternate Number | Digital ID |
|------|-------------|-------|------------------|-------------|
| John Doe | +1234567890 | john.doe@example.com | +0987654321 | A1B2C3D4E5F6 |
| Jane Smith | +1122334455 | jane.smith@example.com | +5566778899 | B2C3D4E5F6G7 |
| Mike Johnson | +9988776655 | mike.j@example.com | +1122334455 | C3D4E5F6G7H8 |

## API Documentation

Once running, visit:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

## Security Considerations

- **Authentication**: All endpoints require Bearer token
- **Input Validation**: All inputs are validated using Pydantic models
- **SQL Injection Protection**: Uses parameterized queries
- **Rate Limiting**: Built-in fraud detection prevents abuse
- **Logging**: Complete audit trail for compliance

## Production Deployment

1. **Environment Variables**: Set appropriate values in `.env`
2. **Database**: Consider PostgreSQL/MySQL for production
3. **SSL**: Use HTTPS in production
4. **Firewall**: Configure appropriate firewall rules
5. **Monitoring**: Set up application monitoring

## Integration with Frontend

The backend is designed to integrate seamlessly with the React frontend:

```javascript
// Example API call from frontend
const response = await fetch('http://localhost:8000/verify_recovery_number', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer YOUR_TOKEN'
    },
    body: JSON.stringify({
        phone_number: '+1234567890',
        alternate_number_input: '+0987654321',
        ip_address: 'user_ip',
        user_agent: navigator.userAgent
    })
});
```

## Error Handling

The API returns appropriate HTTP status codes:
- **200**: Success (including fraud detection)
- **404**: User not found
- **422**: Validation error
- **500**: Internal server error

All errors include detailed messages for debugging.
