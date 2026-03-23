import sqlite3
import os

def migrate():
    db_path = os.path.join(os.path.dirname(__file__), 'instance', 'toy_store.db')
    if not os.path.exists(db_path):
        print(f"Database not found at {db_path}")
        return

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    try:
        cursor.execute("PRAGMA table_info('order')")
        columns = [column[1] for column in cursor.fetchall()]
        
        new_columns = [
            ('shipping_address', 'TEXT'),
            ('city', 'VARCHAR(50)'),
            ('state', 'VARCHAR(50)'),
            ('zip_code', 'VARCHAR(20)'),
            ('country', 'VARCHAR(50)')
        ]

        for col_name, col_type in new_columns:
            if col_name not in columns:
                print(f"Adding '{col_name}' column to 'order' table...")
                cursor.execute(f"ALTER TABLE 'order' ADD COLUMN {col_name} {col_type}")
                conn.commit()
                print(f"Column '{col_name}' added successfully!")
            else:
                print(f"Column '{col_name}' already exists.")

    except Exception as e:
        print(f"Error during migration: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()
