import urllib.request
import json

url = 'http://127.0.0.1:5000/api/auth/login'
data = {
    'email': 'admin@gmail.com',
    'password': 'admin123'
}

req = urllib.request.Request(url)
req.add_header('Content-Type', 'application/json')
jsondata = json.dumps(data).encode('utf-8')
req.add_header('Content-Length', len(jsondata))

try:
    print(f"Sending POST to {url} with {data['email']}...")
    response = urllib.request.urlopen(req, jsondata)
    print(f"Status: {response.status}")
    print(f"Response: {response.read().decode('utf-8')}")
except urllib.error.HTTPError as e:
    print(f"HTTPError: {e.code}")
    print(f"Error Content: {e.read().decode('utf-8')}")
except Exception as e:
    print(f"Error: {e}")
