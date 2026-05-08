from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer
from pydantic import BaseModel
from typing import Optional, Dict, Any
import sqlite3
import json
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="SIM Agentic Platform API", version="1.0.0")
security = HTTPBearer()

# Database setup
def get_db_connection():
    conn = sqlite3.connect('sim_platform.db')
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone_number TEXT UNIQUE NOT NULL,
            email TEXT NOT NULL,
            alternate_number TEXT NOT NULL,
            digital_identifier TEXT UNIQUE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create verification_attempts table for fraud detection
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS verification_attempts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            phone_number TEXT NOT NULL,
            alternate_number_input TEXT NOT NULL,
            attempt_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            success BOOLEAN DEFAULT FALSE,
            ip_address TEXT,
            user_agent TEXT
        )
    ''')
    
    # Insert sample data if table is empty
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        sample_users = [
            ('John Doe', '+1234567890', 'john.doe@example.com', '+0987654321', 'A1B2C3D4E5F6'),
            ('Jane Smith', '+1122334455', 'jane.smith@example.com', '+5566778899', 'B2C3D4E5F6G7'),
            ('Mike Johnson', '+9988776655', 'mike.j@example.com', '+1122334455', 'C3D4E5F6G7H8')
        ]
        cursor.executemany('''
            INSERT INTO users (name, phone_number, email, alternate_number, digital_identifier)
            VALUES (?, ?, ?, ?, ?)
        ''', sample_users)
    
    conn.commit()
    conn.close()

# Pydantic models
class VerificationRequest(BaseModel):
    phone_number: str
    alternate_number_input: str
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None

class VerificationResponse(BaseModel):
    status: str
    message: str
    user_data: Optional[Dict[str, Any]] = None
    attempt_count: Optional[int] = None

class FraudDetectionResponse(BaseModel):
    status: str
    message: str
    is_fraud: bool
    attempt_count: int
    remaining_attempts: int

# Fraud detection logic
def check_fraud_attempts(phone_number: str, alternate_number_input: str) -> tuple[bool, int]:
    """Check if user has exceeded fraud attempt threshold"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Count failed attempts for this phone number in the last 24 hours
    cursor.execute('''
        SELECT COUNT(*) FROM verification_attempts 
        WHERE phone_number = ? 
        AND success = FALSE 
        AND attempt_time > datetime('now', '-24 hours')
    ''', (phone_number,))
    
    failed_attempts = cursor.fetchone()[0]
    conn.close()
    
    # Flag as fraud if 2 or more failed attempts
    is_fraud = failed_attempts >= 2
    return is_fraud, failed_attempts

def log_verification_attempt(phone_number: str, alternate_number_input: str, success: bool, ip_address: str = None, user_agent: str = None):
    """Log verification attempt for fraud detection"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        INSERT INTO verification_attempts (phone_number, alternate_number_input, success, ip_address, user_agent)
        VALUES (?, ?, ?, ?, ?)
    ''', (phone_number, alternate_number_input, success, ip_address, user_agent))
    
    conn.commit()
    conn.close()


@app.on_event("startup")
async def startup_event():
    init_db()

@app.get("/")
async def root():
    return {"message": "SIM Agentic Platform API", "version": "1.0.0"}

@app.post("/verify_recovery_number", response_model=VerificationResponse)
async def verify_recovery_number(
    request: VerificationRequest,
    authorization: str = Depends(security)
):
    """
    Verify recovery number against database with fraud detection
    Returns FRAUD_FLAG if user fails twice within 24 hours
    """
    
    try:
        # Check fraud attempts first
        is_fraud, failed_attempts = check_fraud_attempts(request.phone_number, request.alternate_number_input)
        
        if is_fraud:
            # Log this fraudulent attempt
            log_verification_attempt(
                request.phone_number, 
                request.alternate_number_input, 
                False, 
                request.ip_address, 
                request.user_agent
            )
            
            return VerificationResponse(
                status="FRAUD_FLAG",
                message="Multiple verification failures detected. Request blocked for security reasons.",
                attempt_count=failed_attempts
            )
        
        # Verify alternate number against database
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM users 
            WHERE phone_number = ? AND alternate_number = ?
        ''', (request.phone_number, request.alternate_number_input))
        
        user = cursor.fetchone()
        conn.close()
        
        if user:
            # Successful verification
            log_verification_attempt(
                request.phone_number, 
                request.alternate_number_input, 
                True, 
                request.ip_address, 
                request.user_agent
            )
            
            user_data = {
                "id": user["id"],
                "name": user["name"],
                "phone_number": user["phone_number"],
                "email": user["email"],
                "alternate_number": user["alternate_number"],
                "digital_identifier": user["digital_identifier"]
            }
            
            return VerificationResponse(
                status="SUCCESS",
                message="Alternate number verified successfully",
                user_data=user_data
            )
        else:
            # Failed verification attempt
            log_verification_attempt(
                request.phone_number, 
                request.alternate_number_input, 
                False, 
                request.ip_address, 
                request.user_agent
            )
            
            remaining_attempts = 1 - failed_attempts  # Allow 2 attempts total
            
            return VerificationResponse(
                status="FAILED",
                message=f"Alternate number does not match our records. {remaining_attempts} attempt(s) remaining.",
                attempt_count=failed_attempts + 1
            )
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )

@app.get("/user/{phone_number}")
async def get_user_by_phone(phone_number: str):
    """Get user information by phone number"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT id, name, phone_number, email, created_at 
            FROM users 
            WHERE phone_number = ?
        ''', (phone_number,))
        
        user = cursor.fetchone()
        conn.close()
        
        if user:
            return {
                "id": user["id"],
                "name": user["name"],
                "phone_number": user["phone_number"],
                "email": user["email"],
                "created_at": user["created_at"]
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )

@app.get("/fraud_status/{phone_number}")
async def get_fraud_status(phone_number: str):
    """Get fraud detection status for a phone number"""
    try:
        is_fraud, failed_attempts = check_fraud_attempts(phone_number, "")
        
        return FraudDetectionResponse(
            status="ACTIVE" if not is_fraud else "BLOCKED",
            message=f"Account is { 'active' if not is_fraud else 'blocked due to suspicious activity' }",
            is_fraud=is_fraud,
            attempt_count=failed_attempts,
            remaining_attempts=max(0, 2 - failed_attempts)
        )
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )

@app.delete("/clear_attempts/{phone_number}")
async def clear_verification_attempts(phone_number: str):
    """Clear verification attempts (admin function)"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            DELETE FROM verification_attempts 
            WHERE phone_number = ?
        ''', (phone_number,))
        
        conn.commit()
        conn.close()
        
        return {"message": "Verification attempts cleared successfully"}
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
