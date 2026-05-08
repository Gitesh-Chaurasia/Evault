#!/usr/bin/env python3
"""
SIM Agentic Platform - Backend Server Startup Script
"""

import os
import sys
import subprocess
from pathlib import Path

def check_python_version():
    """Check if Python version is compatible"""
    if sys.version_info < (3, 8):
        print("Error: Python 3.8 or higher is required")
        print(f"Current version: {sys.version}")
        sys.exit(1)
    print(f"✓ Python version: {sys.version.split()[0]}")

def check_requirements():
    """Check if requirements are installed"""
    try:
        import fastapi
        import uvicorn
        import sqlite3
        import pydantic
        print("✓ All required packages are available")
        return True
    except ImportError as e:
        print(f"Error: Missing required package: {e}")
        print("Please run: pip install -r requirements.txt")
        return False

def setup_database():
    """Initialize database if it doesn't exist"""
    if not Path('sim_platform.db').exists():
        print("📊 Initializing database...")
        from main import init_db
        init_db()
        print("✓ Database initialized with sample data")
    else:
        print("✓ Database already exists")

def start_server():
    """Start the FastAPI server"""
    print("\n🚀 Starting SIM Agentic Platform API...")
    print("📖 API Documentation: http://localhost:8000/docs")
    print("🔍 Alternative Docs: http://localhost:8000/redoc")
    print("⚡ Server running on: http://localhost:8000")
    print("\nPress Ctrl+C to stop the server\n")
    
    try:
        import uvicorn
        uvicorn.run(
            "main:app",
            host="0.0.0.0",
            port=8000,
            reload=True,
            log_level="info"
        )
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        sys.exit(1)

def main():
    """Main setup and startup function"""
    print("🔐 SIM Agentic Platform - Backend Setup")
    print("=" * 50)
    
    # Check Python version
    check_python_version()
    
    # Check requirements
    if not check_requirements():
        sys.exit(1)
    
    # Setup database
    setup_database()
    
    # Start server
    start_server()

if __name__ == "__main__":
    main()
