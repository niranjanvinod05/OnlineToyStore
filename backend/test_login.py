from app import app
from models import User
from werkzeug.security import check_password_hash

with app.app_context():
    email = 'admin@example.com'
    password = 'admin123'
    
    users = User.query.all()
    print("All Users:")
    for u in users:
        print(f"ID: {u.id}, Username: {u.username}, Email: '{u.email}', Role: {u.role}")
        
    user = User.query.filter_by(email='admin@gmail.com').first()
    if user:
        print(f"Found admin: {user.email}")
        print(f"Check 'admin123': {check_password_hash(user.password_hash, 'admin123')}")
