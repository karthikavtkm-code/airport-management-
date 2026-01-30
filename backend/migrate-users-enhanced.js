const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'airport_db_5'
};

const migrateUsers = async () => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database for User migration...');

        // 1. Modify ROLE column to be VARCHAR to support more roles
        try {
            await connection.query("ALTER TABLE users MODIFY COLUMN role VARCHAR(50) NOT NULL DEFAULT 'User'");
            console.log("Modified 'role' column to VARCHAR(50).");
        } catch (err) {
            console.log("'role' modification might have failed or already exists:", err.message);
        }

        // 2. Add NAME column
        try {
            await connection.query("ALTER TABLE users ADD COLUMN name VARCHAR(255) AFTER id");
            console.log("Added 'name' column.");
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') console.log("'name' column already exists.");
            else console.error("Error adding 'name':", err.message);
        }

        // 3. Add EMAIL column
        try {
            await connection.query("ALTER TABLE users ADD COLUMN email VARCHAR(255) AFTER name");
            console.log("Added 'email' column.");
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') console.log("'email' column already exists.");
            else console.error("Error adding 'email':", err.message);
        }

        // 4. Add PHONE column
        try {
            await connection.query("ALTER TABLE users ADD COLUMN phone VARCHAR(50) AFTER email");
            console.log("Added 'phone' column.");
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') console.log("'phone' column already exists.");
            else console.error("Error adding 'phone':", err.message);
        }

        // 5. Add DEPARTMENT column
        try {
            await connection.query("ALTER TABLE users ADD COLUMN department VARCHAR(100) AFTER role");
            console.log("Added 'department' column.");
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') console.log("'department' column already exists.");
            else console.error("Error adding 'department':", err.message);
        }

        // 6. Add STATUS column
        try {
            await connection.query("ALTER TABLE users ADD COLUMN status ENUM('Active', 'Inactive') DEFAULT 'Active' AFTER department");
            console.log("Added 'status' column.");
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') console.log("'status' column already exists.");
            else console.error("Error adding 'status':", err.message);
        }

        // 7. Add LAST_LOGIN column
        try {
            await connection.query("ALTER TABLE users ADD COLUMN last_login DATETIME DEFAULT NULL");
            console.log("Added 'last_login' column.");
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') console.log("'last_login' column already exists.");
            else console.error("Error adding 'last_login':", err.message);
        }

        console.log('User table migration completed.');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        if (connection) await connection.end();
    }
};

migrateUsers();
