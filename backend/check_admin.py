from app import app
from models import db, User
from werkzeug.security import generate_password_hash

with app.app_context():
    admin = User.query.filter_by(role='admin').first()
    if admin:
        print(f"Found admin: {admin.username}")
        # Reset password
        admin.password_hash = generate_password_hash('admin123')
        db.session.commit()
        print("Password reset to: admin123")
    else:
        print("Creating admin user...")
        hashed_pw = generate_password_hash('admin123')
        new_admin = User(username='admin', email='admin@example.com', password_hash=hashed_pw, role='admin')
        db.session.add(new_admin)
        db.session.commit()
        print("Admin created: admin / admin123")
