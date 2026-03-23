from app import app
from models import db, Product

with app.app_context():
    # Check if products exist
    if Product.query.first():
        print("Products already exist. Skipping seed.")
    else:
        products = [
            Product(name='LEGO City Police', price=3499, category='Construction', image_url='https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?auto=format&fit=crop&q=80&w=500', stock=50, description='Build your own police station!'),
            Product(name='Barbie Dreamhouse', price=12999, category='Dolls', image_url='https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=500', stock=20, description='The ultimate dreamhouse for Barbie.'),
            Product(name='Hot Wheels Track', price=2499, category='Vehicles', image_url='https://images.unsplash.com/photo-1594787318286-3d835c1d207f?auto=format&fit=crop&q=80&w=500', stock=35, description='High speed racing track.'),
            Product(name='Monopoly Classic', price=999, category='Board Games', image_url='https://images.unsplash.com/photo-1611371805429-ca8a8c790831?auto=format&fit=crop&q=80&w=500', stock=100, description='The classic property trading game.'),
            Product(name='Nerf Elite Blaster', price=1999, category='Outdoor', image_url='https://images.unsplash.com/photo-1554583437-147871b689a7?auto=format&fit=crop&q=80&w=500', stock=40, description='Outdoor fun with foam darts.'),
            Product(name='Peppa Pig Plush', price=799, category='Soft Toys', image_url='https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&q=80&w=500', stock=60, description='Soft and cuddly Peppa Pig.'),
            Product(name='UNO Card Game', price=249, category='Card Games', image_url='https://images.unsplash.com/photo-1606166187734-a433e1015f62?auto=format&fit=crop&q=80&w=500', stock=200, description='Fast fun for everyone.'),
            Product(name='Play-Doh Set', price=899, category='Arts', image_url='https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&q=80&w=500', stock=30, description='Creative modeling clay set.'),
        ]
        
        db.session.add_all(products)
        db.session.commit()
        print("Database seeded successfully!")
