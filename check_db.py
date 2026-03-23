from backend.app import app
from backend.models import Product

with app.app_context():
    products = Product.query.all()
    print(f"Total products: {len(products)}")
    for p in products:
        print(f"ID: {p.id} | Name: {p.name} | Category: {p.category} | Image: {p.image_url}")
