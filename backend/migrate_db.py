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
        # Check if column already exists
        cursor.execute("PRAGMA table_info('order')")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'created_at' not in columns:
            print("Adding 'created_at' column to 'order' table...")
            # SQLite workaround: Use a constant default instead of CURRENT_TIMESTAMP for ALTER TABLE
            cursor.execute("ALTER TABLE 'order' ADD COLUMN created_at DATETIME DEFAULT '2026-01-01 00:00:00'")
            conn.commit()
            print("Migration successful!")
        else:
            print("'created_at' column already exists.")

    except Exception as e:
        print(f"Error during migration: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()
