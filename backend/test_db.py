from app import get_db_connection

connection = get_db_connection()

if connection:
    print("Successfully connected to AWS RDS!")

    cursor = connection.cursor()

    cursor.execute("SELECT DATABASE(), @@hostname")
    result = cursor.fetchone()

    print("Database:", result[0])
    print("Server:", result[1])

    cursor.execute("SHOW TABLES")

    print("\nAvailable tables:")

    for table in cursor.fetchall():
        print(table[0])

    cursor.close()
    connection.close()

else:
    print("Database connection failed!")