import sqlite3
import os

db_path = os.path.join('backend', 'instance', 'toy_store.db')

def check_and_deplete():
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Get products with stock > 0
    cursor.execute("SELECT id, name, stock FROM product WHERE stock > 0 LIMIT 1")
    product = cursor.fetchone()
    
    if product:
        pid, name, stock = product
        print(f"DEBUG: Found product '{name}' (ID: {pid}) with stock {stock}")
        
        # Deplete stock
        cursor.execute("UPDATE product SET stock = 0 WHERE id = ?", (pid,))
        conn.commit()
        print(f"DEBUG: Depleted stock for '{name}' to 0.")
    else:
        print("DEBUG: No products with stock > 0 found.")
    
    conn.close()

if __name__ == "__main__":
    check_and_deplete()
