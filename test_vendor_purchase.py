import urllib.request
import json

BASE_URL = 'http://127.0.0.1:5000/api/admin'

def test_endpoint(method, endpoint, data=None):
    url = f"{BASE_URL}/{endpoint}"
    req = urllib.request.Request(url, method=method)
    req.add_header('Content-Type', 'application/json')
    
    if data:
        jsondata = json.dumps(data).encode('utf-8')
        req.add_header('Content-Length', len(jsondata))
        response = urllib.request.urlopen(req, jsondata)
    else:
        response = urllib.request.urlopen(req)
        
    print(f"{method} {endpoint}: {response.status}")
    print(response.read().decode('utf-8'))

try:
    print("Testing Add Vendor...")
    test_endpoint('POST', 'vendors', {
        'name': 'Test Vendor',
        'contact_email': 'vendor@test.com',
        'phone': '1234567890',
        'address': '123 Test St'
    })
    
    print("\nTesting Get Vendors...")
    test_endpoint('GET', 'vendors')
    
except urllib.error.HTTPError as e:
    print(f"HTTPError: {e.code}")
    print(e.read().decode('utf-8'))
except Exception as e:
    print(f"Error: {e}")
