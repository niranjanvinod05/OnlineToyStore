from app import app
from models import db, Product

with app.app_context():
    # Update Mario Kart Set
    p1 = Product.query.filter(Product.name.contains('Mario Kart')).first()
    if p1:
        p1.image_url = '/images/mario-kart.png'
        print(f"Updated {p1.name} image URL.")
    
    # Update Badminton Racket
    p2 = Product.query.filter(Product.name.contains('Badminton')).first()
    if p2:
        p2.image_url = '/images/badminton.png'
        print(f"Updated {p2.name} image URL.")
    
    db.session.commit()
    print("Database updated successfully.")
