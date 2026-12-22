import sqlite3

connection = sqlite3.connect("admission.db")

connection.execute("""
ALTER TABLE student_enquiries
ADD COLUMN status VARCHAR(20) DEFAULT 'Pending'
""")

connection.commit()
connection.close()

print("Status column added successfully!")
