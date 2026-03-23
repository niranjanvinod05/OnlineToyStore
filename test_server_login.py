import requests

url = 'http://127.0.0.1:5000/api/auth/login'
credentials = {
    'email': 'admin@gmail.com',
    'password': 'admin123'
}

try:
    print(f"Attempting login to {url} with {credentials['email']}...")
    response = requests.post(url, json=credentials)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
