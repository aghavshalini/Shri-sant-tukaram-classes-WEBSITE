import sqlite3

connection = sqlite3.connect("admission.db")

connection.execute("""
ALTER TABLE student_enquiries
ADD COLUMN created_at DATETIME
""")

connection.execute("""
UPDATE student_enquiries
SET created_at = CURRENT_TIMESTAMP
WHERE created_at IS NULL
""")

connection.commit()
connection.close()

print("Database updated successfully!")