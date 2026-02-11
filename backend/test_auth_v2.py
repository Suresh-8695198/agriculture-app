import requests
import json

BASE_URL = "http://127.0.0.1:8000/api/auth"

def test_registration():
    url = f"{BASE_URL}/register/"
    payload = {
        "phone_number": "9876543210",
        "password": "strongpassword123",
        "email": "farmer@example.com",
        "first_name": "Kisan",
        "last_name": "Bhai",
        "role": "farmer"
    }
    headers = {'Content-Type': 'application/json'}
    
    print(f"Testing Registration (Farmer) at {url}...")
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
        "phone_number": "9876543210",
        "password": "strongpassword123"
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
    test_registration()
    test_login()
