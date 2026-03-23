import os
from dotenv import load_dotenv

# Load .env from the backend directory explicitly
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'), override=True)

from flask import Flask
from flask_cors import CORS
from models import db
from routes import api_bp

app = Flask(__name__)
CORS(app)

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(app.root_path, 'instance', 'toy_store.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

print(f"DEBUG: Unknown DB Path: {app.config['SQLALCHEMY_DATABASE_URI']}")

db.init_app(app)

app.register_blueprint(api_bp, url_prefix='/api')

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)
