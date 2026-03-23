import os
from dotenv import load_dotenv
import razorpay

load_dotenv()

key_id = os.getenv('RAZORPAY_KEY_ID')
key_secret = os.getenv('RAZORPAY_KEY_SECRET')

print(f"Key ID: {key_id}")
print(f"Key Secret: {key_secret[:4]}...{key_secret[-4:]}" if key_secret else "Key Secret: None")

try:
    client = razorpay.Client(auth=(key_id, key_secret))
    order = client.order.create({
        'amount': 100,
        'currency': 'INR',
        'receipt': 'test_receipt'
    })
    print("Successfully created a test order.")
    print(f"Order ID: {order['id']}")
except Exception as e:
    print(f"Error: {e}")
