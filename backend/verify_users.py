from app import app
from models import User

print(f"App instance path: {app.instance_path}")
print(f"App root path: {app.root_path}")

with app.app_context():
    users = User.query.all()
    print(f"Users in DB: {[u.username for u in users]}")
    admin = User.query.filter_by(role='admin').first()
    if admin:
        print(f"Admin hash start: {admin.password_hash[:20]}")
