import requests
import json

BASE_URL = "http://127.0.0.1:8000/api/auth"

def test_registration():
    url = f"{BASE_URL}/register/"
    payload = {
        "phone_number": "1234567890",
        "password": "testpassword123",
        "email": "test@example.com",
        "first_name": "Test",
        "last_name": "User"
    }
    headers = {'Content-Type': 'application/json'}
    
    print(f"Testing Registration at {url}...")
    try:
        response = requests.post(url, data=json.dumps(payload), headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.status_code == 201
    except Exception as e:
        print(f"Error during registration: {e}")
        return False

def test_login():
    url = f"{BASE_URL}/login/"
    payload = {
        "phone_number": "1234567890",
        "password": "testpassword123"
    }
    headers = {'Content-Type': 'application/json'}
    
    print(f"\nTesting Login at {url}...")
    try:
        response = requests.post(url, data=json.dumps(payload), headers=headers)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"Error during login: {e}")
        return False

if __name__ == "__main__":
    if test_registration():
        test_login()
    else:
        # Try login anyway in case user exists
        test_login()
