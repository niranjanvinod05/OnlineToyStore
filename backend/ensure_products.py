from app import app
from models import db, Product, Category

# Categories hardcoded in frontend/src/components/ProductList.jsx
REQUIRED_CATEGORIES = [
    'Construction',
    'Dolls',
    'Vehicles',
    'Board Games',
    'Outdoor',
    'Soft Toys',
    'Card Games',
    'Arts'
]

with app.app_context():
    print("Checking category coverage...")
    
    # 1. Ensure Categories exist in DB (for Admin Panel)
    for cat_name in REQUIRED_CATEGORIES:
        existing_cat = Category.query.filter_by(name=cat_name).first()
        if not existing_cat:
            print(f"Creating missing category: {cat_name}")
            new_cat = Category(name=cat_name, description=f"All things {cat_name}")
            db.session.add(new_cat)
    
    db.session.commit() # Commit categories first
    
    # 2. Ensure each category has at least one product
    products_added = 0
    for cat_name in REQUIRED_CATEGORIES:
        product_count = Product.query.filter_by(category=cat_name).count()
        print(f"Category '{cat_name}': {product_count} products.")

        if product_count == 0:
            print(f"-> Adding dummy product for '{cat_name}'...")
            dummy_product = Product(
                name=f"{cat_name} Starter Set",
                price=999,
                category=cat_name,
                image_url='https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&q=80&w=500', 
                stock=10,
                description=f"A perfect entry point for the {cat_name} collection."
            )
            db.session.add(dummy_product)
            products_added += 1

    if products_added > 0:
        db.session.commit()
        print(f"Successfully added {products_added} products.")
    else:
        print("All categories have at least one product.")
