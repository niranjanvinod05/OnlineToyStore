from flask import Blueprint, jsonify, request, current_app
from models import db, Product, Order, OrderItem, User, Vendor, Purchase, Category, LoginHistory, Notification
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
import os
import uuid
from datetime import datetime, timedelta

api_bp = Blueprint('api', __name__)

# --- Authentication Routes ---
@api_bp.route('/auth/register', methods=['POST'])
def register():
    data = request.json
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 400
    
    hashed_password = generate_password_hash(data['password'])
    new_user = User(
        username=data['username'],
        email=data['email'],
        password_hash=hashed_password,
        role=data.get('role', 'customer') # Default to customer
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({'message': 'User created successfully'}), 201

@api_bp.route('/auth/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data['email']).first()
    if user and check_password_hash(user.password_hash, data['password']):
        # Record Login History
        log = LoginHistory(
            user_id=user.id,
            ip_address=request.remote_addr
        )
        db.session.add(log)
        db.session.commit()

        return jsonify({
            'message': 'Login successful',
            'user': user.to_dict()
        })
    return jsonify({'error': 'Invalid credentials'}), 401

# --- Product Routes ---
@api_bp.route('/products', methods=['GET'])
def get_products():
    products = Product.query.all()
    return jsonify([p.to_dict() for p in products])

@api_bp.route('/products/<int:id>', methods=['GET'])
def get_product(id):
    product = Product.query.get_or_404(id)
    return jsonify(product.to_dict())

@api_bp.route('/products', methods=['POST'])
def add_product():
    data = request.json
    
    # Check if name already exists
    existing = Product.query.filter_by(name=data['name']).first()
    if existing:
        return jsonify({'error': 'A product with this name already exists. Please use a unique name.'}), 400
    new_product = Product(
        name=data['name'],
        description=data.get('description', ''),
        price=float(data['price']),
        category=data.get('category', 'Construction'),
        image_url=data.get('image_url', ''),
        stock=int(data.get('stock', 0))
    )
    db.session.add(new_product)
    db.session.commit()
    return jsonify(new_product.to_dict()), 201

@api_bp.route('/products/<int:id>', methods=['PUT'])
def update_product(id):
    product = Product.query.get_or_404(id)
    data = request.json
    
    product.name = data.get('name', product.name)
    product.description = data.get('description', product.description)
    product.category = data.get('category', product.category)
    if 'price' in data:
        product.price = float(data['price'])
    product.image_url = data.get('image_url', product.image_url)
    if 'stock' in data:
        product.stock = int(data['stock'])
        
    db.session.commit()
    return jsonify({'message': 'Product updated', 'product': product.to_dict()})

@api_bp.route('/products/<int:id>', methods=['DELETE'])
def delete_product(id):
    product = Product.query.get_or_404(id)
    db.session.delete(product)
    db.session.commit()
    return jsonify({'message': 'Product deleted'}), 200

# --- File Upload Route ---
UPLOAD_FOLDER = os.path.join('static', 'uploads')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@api_bp.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file and allowed_file(file.filename):
        # Create a unique filename to avoid collisions
        ext = file.filename.rsplit('.', 1)[1].lower()
        filename = secure_filename(f"{uuid.uuid4().hex}.{ext}")
        
        # Ensure static/uploads exists in the backend root
        # routes.py is in backend/
        backend_root = os.path.dirname(os.path.abspath(__file__))
        upload_path = os.path.join(backend_root, UPLOAD_FOLDER)
        
        if not os.path.exists(upload_path):
            os.makedirs(upload_path)
            
        file.save(os.path.join(upload_path, filename))
        
        # We return the absolute URL relative to the server root
        return jsonify({'image_url': f'/static/uploads/{filename}'})
    
    return jsonify({'error': 'File type not allowed'}), 400

# --- Order Routes ---
# --- Order Routes ---
import razorpay
import os

def get_razorpay_client():
    key_id = os.getenv('RAZORPAY_KEY_ID')
    key_secret = os.getenv('RAZORPAY_KEY_SECRET')
    print(f"DEBUG: Using Razorpay Key ID: {key_id}")
    if not key_id or not key_secret:
        print("CRITICAL: RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is missing!")
    return razorpay.Client(auth=(key_id, key_secret))

@api_bp.route('/create-razorpay-order', methods=['POST'])
def create_razorpay_order():
    data = request.json
    amount = data['amount'] # In paise (e.g. 1000 = Rs 10)
    
    try:
        order_data = {
            'amount': amount,
            'currency': 'INR',
            'receipt': 'order_rcptid_11',
            'payment_capture': 1 
        }
        razorpay_order = get_razorpay_client().order.create(data=order_data)
        return jsonify(razorpay_order)
    except Exception as e:
        print(f"Razorpay Error: {e}")
        return jsonify({'error': str(e)}), 400

@api_bp.route('/orders', methods=['POST'])
def create_order():
    data = request.json
    try:
        # 1. First, validate stock for all items
        for item in data['items']:
            product = Product.query.get(item['product_id'])
            if not product:
                return jsonify({'error': f"Product ID {item['product_id']} not found"}), 404
            if product.stock < item['quantity']:
                return jsonify({'error': f"Insufficient stock for {product.name}. Available: {product.stock}"}), 400

        # 2. Verify Razorpay Payment (if provided)
        if 'razorpay_payment_id' in data:
            order_id = data.get('razorpay_order_id')
            try:
                get_razorpay_client().utility.verify_payment_signature({
                    'razorpay_order_id': order_id,
                    'razorpay_payment_id': data.get('razorpay_payment_id'),
                    'razorpay_signature': data.get('razorpay_signature')
                })
            except Exception as e:
                print(f"Signature Verification Failed: {e}")
                return jsonify({'error': 'Invalid payment signature'}), 400

        # 3. Create the Order
        new_order = Order(
            customer_name=data['customer_name'],
            customer_email=data['customer_email'],
            total_price=data['total_price'],
            razorpay_order_id=data.get('razorpay_order_id'),
            razorpay_payment_id=data.get('razorpay_payment_id'),
            razorpay_signature=data.get('razorpay_signature'),
            shipping_address=data.get('shipping_address'),
            city=data.get('city'),
            state=data.get('state'),
            zip_code=data.get('zip_code'),
            country=data.get('country'),
            phone=data.get('phone'),
            locality=data.get('locality'),
            landmark=data.get('landmark'),
            alt_phone=data.get('alt_phone'),
            address_type=data.get('address_type'),
            status='Paid' if 'razorpay_payment_id' in data else 'Pending'
        )
        db.session.add(new_order)
        db.session.flush()

        # 4. Create items and reduce stock
        for item in data['items']:
            product = Product.query.get(item['product_id'])
            
            # Reduce Stock
            product.stock -= item['quantity']
            
            order_item = OrderItem(
                order_id=new_order.id,
                product_id=product.id,
                quantity=item['quantity'],
                price=item['price']
            )
            db.session.add(order_item)
        
        db.session.commit()
        return jsonify(new_order.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@api_bp.route('/cart/validate', methods=['POST'])
def validate_cart():
    """Check current stock for all cart items and report any issues."""
    data = request.json
    items = data.get('items', [])
    issues = []
    for item in items:
        product = Product.query.get(item['product_id'])
        if not product:
            issues.append({
                'product_id': item['product_id'],
                'name': 'Unknown Product',
                'requested': item['quantity'],
                'available': 0,
                'out_of_stock': True
            })
        elif product.stock == 0:
            issues.append({
                'product_id': product.id,
                'name': product.name,
                'requested': item['quantity'],
                'available': 0,
                'out_of_stock': True
            })
        elif product.stock < item['quantity']:
            issues.append({
                'product_id': product.id,
                'name': product.name,
                'requested': item['quantity'],
                'available': product.stock,
                'out_of_stock': False
            })
    return jsonify({'valid': len(issues) == 0, 'issues': issues})

# --- Customer Routes ---
@api_bp.route('/my_orders', methods=['GET'])
def get_my_orders():
    email = request.args.get('email')
    if not email:
        return jsonify({'error': 'Email is required'}), 400
    
    orders = Order.query.filter_by(customer_email=email).order_by(Order.id.desc()).all()
    return jsonify([o.to_dict() for o in orders])

@api_bp.route('/customer/cancel_order', methods=['POST'])
def customer_cancel_order():
    data = request.json
    order_id = data.get('order_id')
    email = data.get('email')
    
    if not order_id or not email:
        return jsonify({'error': 'Order ID and Email are required'}), 400
    
    order = Order.query.get(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    
    if order.customer_email != email:
        return jsonify({'error': 'Unauthorized to cancel this order'}), 403
    
    if order.status not in ['Paid', 'Processing', 'Pending']:
        return jsonify({'error': f'Order cannot be cancelled in its current status: {order.status}'}), 400

    # Restore stock
    for item in order.items:
        product = Product.query.get(item.product_id)
        if product:
            product.stock += item.quantity
            
    order.status = 'Cancelled'
    db.session.commit()
    
    return jsonify({'message': 'Order cancelled successfully and stock restored'}), 200

# --- Admin Routes ---
@api_bp.route('/admin/orders', methods=['GET'])
def get_all_orders():
    orders = Order.query.all()
    return jsonify([o.to_dict() for o in orders])

@api_bp.route('/admin/couriers', methods=['GET'])
def get_couriers():
    couriers = User.query.filter_by(role='courier').all()
    return jsonify([c.to_dict() for c in couriers])

@api_bp.route('/admin/assign_courier', methods=['POST'])
def assign_courier():
    data = request.json
    order = Order.query.get(data['order_id'])
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    
    order.courier_id = data['courier_id']
    order.status = 'Processing'
    db.session.commit()
    return jsonify({'message': 'Courier assigned'}), 200

@api_bp.route('/admin/update_status', methods=['POST'])
def admin_update_status():
    data = request.json
    order = Order.query.get(data['order_id'])
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    
    new_status = data['status']

    # Restore stock if cancelling
    if new_status == 'Cancelled' and order.status != 'Cancelled':
        for item in order.items:
            product = Product.query.get(item.product_id)
            if product:
                product.stock += item.quantity

    order.status = new_status
    db.session.commit()
    return jsonify({'message': f"Order status updated to {new_status}"}), 200

# --- Courier Routes ---
@api_bp.route('/courier/orders/<int:courier_id>', methods=['GET'])
def get_courier_orders(courier_id):
    orders = Order.query.filter_by(courier_id=courier_id).all()
    return jsonify([o.to_dict() for o in orders])

@api_bp.route('/courier/update_status', methods=['POST'])
def update_status():
    data = request.json
    order = Order.query.get(data['order_id'])
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    
    new_status = data['status']
    
    # Restore stock if cancelling
    if new_status == 'Cancelled' and order.status != 'Cancelled':
        for item in order.items:
            product = Product.query.get(item.product_id)
            if product:
                product.stock += item.quantity
    
    order.status = new_status
    db.session.commit()
    return jsonify({'message': 'Status updated'}), 200

@api_bp.route('/staff/staff', methods=['POST'])
def staff_create_staff():
    # Allow staff to create couriers but not admins
    data = request.json
    if data.get('role') == 'admin':
        return jsonify({'error': 'Staff cannot create admins'}), 401
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 400
    
    hashed_password = generate_password_hash(data['password'])
    new_user = User(
        username=data['username'],
        email=data['email'],
        password_hash=hashed_password,
        role=data['role'] # 'admin' or 'courier'
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({'message': 'Staff created successfully'}), 201

@api_bp.route('/admin/staff', methods=['POST'])
def create_staff():
    data = request.json
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 400
    
    hashed_password = generate_password_hash(data['password'])
    new_user = User(
        username=data['username'],
        email=data['email'],
        password_hash=hashed_password,
        role=data['role'] # 'admin' or 'courier'
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({'message': 'Staff created successfully'}), 201

@api_bp.route('/admin/users/<int:id>', methods=['DELETE'])
def delete_user(id):
    user = User.query.get_or_404(id)
    if user.role == 'admin':
         return jsonify({'error': 'Cannot delete admin'}), 400
    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'User deleted'}), 200

@api_bp.route('/users/<int:id>', methods=['PUT'])
def update_user(id):
    user = User.query.get_or_404(id)
    data = request.json
    
    # Check if email is taken by another user
    if 'email' in data and User.query.filter(User.email == data['email'], User.id != id).first():
        return jsonify({'error': 'Email already exists'}), 400
        
    user.username = data.get('username', user.username)
    user.email = data.get('email', user.email)
    
    if data.get('password'):
        user.password_hash = generate_password_hash(data['password'])
        
    db.session.commit()
    return jsonify({'message': 'Profile updated successfully', 'user': user.to_dict()}), 200

# --- New Dashboard Routes ---

# Vendors
@api_bp.route('/admin/vendors', methods=['GET'])
def get_vendors():
    vendors = Vendor.query.all()
    return jsonify([v.to_dict() for v in vendors])

@api_bp.route('/admin/vendors', methods=['POST'])
def add_vendor():
    data = request.json
    phone = data.get('phone', '')
    
    if not phone.isdigit():
        return jsonify({'error': 'Phone number must contain only numbers'}), 400
    if len(phone) < 10:
        return jsonify({'error': 'Phone number must be at least 10 digits long'}), 400

    new_vendor = Vendor(
        name=data['name'],
        contact_email=data.get('contact_email'),
        phone=phone,
        address=data.get('address')
    )
    db.session.add(new_vendor)
    db.session.commit()
    return jsonify(new_vendor.to_dict()), 201

@api_bp.route('/admin/vendors/<int:id>', methods=['DELETE'])
def delete_vendor(id):
    v = Vendor.query.get_or_404(id)
    db.session.delete(v)
    db.session.commit()
    return jsonify({'message': 'Vendor deleted'}), 200

# Purchases
@api_bp.route('/admin/purchases', methods=['GET'])
def get_purchases():
    purchases = Purchase.query.order_by(Purchase.timestamp.desc()).all()
    return jsonify([p.to_dict() for p in purchases])

@api_bp.route('/admin/purchases', methods=['POST'])
def add_purchase():
    data = request.json
    # Validate product and vendor exist
    product = Product.query.get_or_404(data['product_id'])
    vendor = Vendor.query.get_or_404(data['vendor_id'])
    
    new_purchase = Purchase(
        vendor_id=vendor.id,
        product_id=product.id,
        quantity=data['quantity'],
        total_cost=data['total_cost']
    )
    
    # Update product stock
    product.stock += int(data['quantity'])
    
    db.session.add(new_purchase)
    db.session.commit()
    return jsonify(new_purchase.to_dict()), 201

# Categories
@api_bp.route('/admin/categories', methods=['GET'])
def get_categories():
    categories = Category.query.all()
    return jsonify([c.to_dict() for c in categories])

@api_bp.route('/admin/categories', methods=['POST'])
def add_category():
    data = request.json
    if Category.query.filter_by(name=data['name']).first():
        return jsonify({'error': 'Category already exists'}), 400
    
    new_cat = Category(name=data['name'], description=data.get('description'))
    db.session.add(new_cat)
    db.session.commit()
    return jsonify(new_cat.to_dict()), 201

@api_bp.route('/admin/categories/<int:id>', methods=['DELETE'])
def delete_category(id):
    c = Category.query.get_or_404(id)
    db.session.delete(c)
    db.session.commit()
    return jsonify({'message': 'Category deleted'}), 200

# Customers
@api_bp.route('/admin/customers', methods=['GET'])
def get_customers():
    # Filter out users with missing essential data
    customers = User.query.filter(
        User.role == 'customer',
        User.username != '',
        User.username.isnot(None),
        User.email != '',
        User.email.isnot(None)
    ).all()
    return jsonify([c.to_dict() for c in customers])

# Login History
@api_bp.route('/admin/login_history', methods=['GET'])
def get_login_history():
    history = LoginHistory.query.order_by(LoginHistory.timestamp.desc()).all()
    return jsonify([h.to_dict() for h in history])

# Notifications
@api_bp.route('/notifications', methods=['GET'])
def get_notifications():
    # In a real app, this might be filtered by user. For now, returning all for demo/admin.
    notes = Notification.query.order_by(Notification.created_at.desc()).limit(50).all()
    return jsonify([n.to_dict() for n in notes])

@api_bp.route('/notifications', methods=['POST'])
def create_notification():
    data = request.json
    note = Notification(message=data['message'], type=data.get('type', 'info'))
    db.session.add(note)
    db.session.commit()
    return jsonify(note.to_dict()), 201

# Dashboard Stats
@api_bp.route('/admin/stats', methods=['GET'])
def get_stats():
    # Simple counts
    total_orders = Order.query.count()
    total_products = Product.query.count()
    total_users = User.query.count()
    # Calculate total revenue
    total_revenue = db.session.query(db.func.sum(Order.total_price)).scalar() or 0
    
    return jsonify({
        'total_orders': total_orders,
        'total_products': total_products,
        'total_users': total_users,
        'total_revenue': total_revenue
    })
# --- Staff Routes ---
# (Logically separate from admin routes for modularity/security)

@api_bp.route('/staff/orders', methods=['GET'])
def staff_get_orders():
    orders = Order.query.all()
    return jsonify([o.to_dict() for o in orders])

@api_bp.route('/staff/couriers', methods=['GET'])
def staff_get_couriers():
    couriers = User.query.filter_by(role='courier').all()
    return jsonify([c.to_dict() for c in couriers])

@api_bp.route('/staff/stats', methods=['GET'])
def staff_get_stats():
    # Mirroring admin stats for now, but keeping route separate
    total_orders = Order.query.count()
    total_products = Product.query.count()
    total_users = User.query.count()
    total_revenue = db.session.query(db.func.sum(Order.total_price)).scalar() or 0
    return jsonify({
        'total_orders': total_orders,
        'total_products': total_products,
        'total_users': total_users,
        'total_revenue': total_revenue
    })

@api_bp.route('/admin/revenue-data', methods=['GET'])
def get_revenue_data():
    data = []
    today = datetime.now().date()
    for i in range(6, -1, -1):
        date = today - timedelta(days=i)
        start_time = datetime(date.year, date.month, date.day, 0, 0, 0)
        end_time = datetime(date.year, date.month, date.day, 23, 59, 59)
        
        daily_revenue = db.session.query(db.func.sum(Order.total_price)).filter(
            Order.created_at >= start_time,
            Order.created_at <= end_time,
            Order.status != 'Cancelled'
        ).scalar() or 0
        
        data.append({
            'date': date.strftime('%b %d'),
            'revenue': daily_revenue
        })
    return jsonify(data)

@api_bp.route('/staff/revenue-data', methods=['GET'])
def staff_get_revenue_data():
    return get_revenue_data()

@api_bp.route('/staff/categories', methods=['GET'])
def staff_get_categories():
    categories = Category.query.all()
    return jsonify([c.to_dict() for c in categories])

@api_bp.route('/staff/vendors', methods=['GET'])
def staff_get_vendors():
    vendors = Vendor.query.all()
    return jsonify([v.to_dict() for v in vendors])

@api_bp.route('/staff/purchases', methods=['GET'])
def staff_get_purchases():
    purchases = Purchase.query.order_by(Purchase.timestamp.desc()).all()
    return jsonify([p.to_dict() for p in purchases])

@api_bp.route('/staff/customers', methods=['GET'])
def staff_get_customers():
    # Filter out users with missing essential data
    customers = User.query.filter(
        User.role == 'customer',
        User.username != '',
        User.username.isnot(None),
        User.email != '',
        User.email.isnot(None)
    ).all()
    return jsonify([c.to_dict() for c in customers])

@api_bp.route('/staff/login_history', methods=['GET'])
def staff_get_login_history():
    history = LoginHistory.query.order_by(LoginHistory.timestamp.desc()).all()
    return jsonify([h.to_dict() for h in history])

@api_bp.route('/staff/assign_courier', methods=['POST'])
def staff_assign_courier():
    data = request.json
    order = Order.query.get(data['order_id'])
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    order.courier_id = data['courier_id']
    order.status = 'Processing'
    db.session.commit()
    return jsonify({'message': 'Courier assigned'}), 200

@api_bp.route('/staff/update_status', methods=['POST'])
def staff_update_status():
    data = request.json
    order = Order.query.get(data['order_id'])
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    new_status = data['status']
    if new_status == 'Cancelled' and order.status != 'Cancelled':
        for item in order.items:
            product = Product.query.get(item.product_id)
            if product: product.stock += item.quantity
    order.status = new_status
    db.session.commit()
    return jsonify({'message': f"Order status updated to {new_status}"}), 200

@api_bp.route('/staff/vendors', methods=['POST'])
def staff_add_vendor():
    data = request.json
    phone = data.get('phone', '')
    
    if not phone.isdigit():
        return jsonify({'error': 'Phone number must contain only numbers'}), 400
    if len(phone) < 10:
        return jsonify({'error': 'Phone number must be at least 10 digits long'}), 400

    new_v = Vendor(
        name=data['name'], 
        contact_email=data.get('contact_email'), 
        phone=phone, 
        address=data.get('address')
    )
    db.session.add(new_v)
    db.session.commit()
    return jsonify(new_v.to_dict()), 201

@api_bp.route('/staff/purchases', methods=['POST'])
def staff_add_purchase():
    data = request.json
    product = Product.query.get_or_404(data['product_id'])
    vendor = Vendor.query.get_or_404(data['vendor_id'])
    new_p = Purchase(vendor_id=vendor.id, product_id=product.id, quantity=data['quantity'], total_cost=data['total_cost'])
    product.stock += int(data['quantity'])
    db.session.add(new_p)
    db.session.commit()
    return jsonify(new_p.to_dict()), 201
