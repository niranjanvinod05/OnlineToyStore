from app import app
from models import db
import sqlite3

def add_columns():
    with app.app_context():
        # Get database path
        db_uri = app.config['SQLALCHEMY_DATABASE_URI']
        if db_uri.startswith('sqlite:///'):
            db_path = db_uri.replace('sqlite:///', '')
            # Handle relative paths (instance folder)
            import os
            if not os.path.isabs(db_path):
                db_path = os.path.join(app.instance_path, 'toy_store.db')
            
            print(f"Migrating database at: {db_path}")
            
            try:
                conn = sqlite3.connect(db_path)
                cursor = conn.cursor()
                
                # List tables
                cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
                tables = cursor.fetchall()
                print(f"Tables found: {tables}")

                # Check if columns exist
                # SQLite PRAGMA table_info doesn't need quotes usually if handled right, but let's see.
                target_table = None
                for t in tables:
                    if t[0] == 'order' or t[0] == 'Order':
                        target_table = t[0]
                        break
                
                if not target_table:
                    print("Table 'order' not found!")
                    return

                print(f"Targeting table: {target_table}")
                cursor.execute(f"PRAGMA table_info([{target_table}])")
                columns = [info[1] for info in cursor.fetchall()]
                print(f"Existing columns: {columns}")
                
                if 'razorpay_order_id' not in columns:
                    print("Adding razorpay_order_id...")
                    cursor.execute(f"ALTER TABLE [{target_table}] ADD COLUMN razorpay_order_id VARCHAR(100)")
                
                if 'razorpay_payment_id' not in columns:
                    print("Adding razorpay_payment_id...")
                    cursor.execute(f"ALTER TABLE [{target_table}] ADD COLUMN razorpay_payment_id VARCHAR(100)")
                    
                if 'razorpay_signature' not in columns:
                    print("Adding razorpay_signature...")
                    cursor.execute(f"ALTER TABLE [{target_table}] ADD COLUMN razorpay_signature VARCHAR(200)")
                
                conn.commit()
                conn.close()
                print("Migration successful.")
            except Exception as e:
                print(f"Migration failed: {e}")
        else:
            print("Only SQLite migration is supported by this script.")

if __name__ == "__main__":
    add_columns()
