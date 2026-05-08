#!/usr/bin/env python3
"""
Simple test script to verify FastAPI backend functionality
"""

import requests
import json

def test_api():
    """Test the verify_recovery_number endpoint"""
    base_url = "http://localhost:8000"
    
    # Test data
    test_cases = [
        {
            "name": "Valid verification",
            "phone_number": "+1234567890",
            "alternate_number_input": "+0987654321"
        },
        {
            "name": "Invalid alternate number",
            "phone_number": "+1234567890", 
            "alternate_number_input": "+1111111111"
        },
        {
            "name": "Non-existent user",
            "phone_number": "+9999999999",
            "alternate_number_input": "+8888888888"
        }
    ]
    
    for test_case in test_cases:
        print(f"\n🧪 Testing: {test_case['name']}")
        print(f"Phone: {test_case['phone_number']}")
        print(f"Alternate: {test_case['alternate_number_input']}")
        
        try:
            response = requests.post(
                f"{base_url}/verify_recovery_number",
                json=test_case,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            print(f"Status Code: {response.status_code}")
            print(f"Response: {response.json()}")
            
        except requests.exceptions.ConnectionError:
            print("❌ Connection Error: Backend server is not running")
        except requests.exceptions.Timeout:
            print("❌ Timeout Error: Request timed out")
        except Exception as e:
            print(f"❌ Error: {str(e)}")
        
        print("-" * 50)

if __name__ == "__main__":
    print("🔐 SIM Agentic Platform - API Test")
    print("=" * 50)
    print("Make sure the backend server is running on http://localhost:8000")
    print("Run: python main.py or python start_server.py")
    print("=" * 50)
    test_api()
