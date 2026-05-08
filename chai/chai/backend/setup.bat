@echo off
echo 🔐 SIM Agentic Platform - Backend Setup
echo ========================================
echo.

echo 📦 Installing Python dependencies...
python -m pip install fastapi uvicorn sqlalchemy pydantic python-multipart python-jose passlib python-dotenv requests

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install dependencies
    echo Please ensure Python and pip are properly installed
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully
echo.

echo 🗄️ Initializing database...
python -c "from main import init_db; init_db()"

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to initialize database
    pause
    exit /b 1
)

echo ✅ Database initialized successfully
echo.

echo 🚀 Starting FastAPI server...
echo 📖 API Documentation: http://localhost:8000/docs
echo 🔍 Alternative Docs: http://localhost:8000/redoc
echo ⚡ Server will run on: http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo.

python main.py
