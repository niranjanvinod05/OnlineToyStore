from app import app
from models import db, Product

with app.app_context():
    # Fix UNO cards image
    # Note: Using several variations to catch possible naming differences
    products = Product.query.filter(
        (Product.name.ilike('%UNO%'))
    ).all()
    
    uno_url = 'https://images.unsplash.com/photo-1629131726692-1accd0c93fd0?auto=format&fit=crop&q=80&w=500'
    
    for p in products:
        p.image_url = uno_url
        print(f"Updated {p.name} image URL to {uno_url}")
    
    db.session.commit()
    print("Database updated successfully.")
