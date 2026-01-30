const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupDatabase() {
    let connection;

    try {
        // First, connect without specifying a database
        console.log('🔌 Connecting to MySQL server...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            port: process.env.DB_PORT || 3306,
            multipleStatements: true
        });

        console.log('✅ Connected to MySQL server successfully!');

        // Create database if it doesn't exist
        console.log(`📦 Creating database '${process.env.DB_NAME}' if it doesn't exist...`);
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
        console.log(`✅ Database '${process.env.DB_NAME}' is ready!`);

        // Use the database
        await connection.query(`USE ${process.env.DB_NAME}`);

        // Check if tables exist
        const [tables] = await connection.query('SHOW TABLES');

        if (tables.length === 0) {
            console.log('📋 No tables found. Creating database schema...');

            // Read and execute schema.sql
            const fs = require('fs');
            const path = require('path');
            const schemaPath = path.join(__dirname, 'schema.sql');

            if (fs.existsSync(schemaPath)) {
                const schema = fs.readFileSync(schemaPath, 'utf8');
                // Replace database name in schema
                const updatedSchema = schema.replace(/airport_db_5/g, process.env.DB_NAME);
                await connection.query(updatedSchema);
                console.log('✅ Database schema created successfully!');
            } else {
                console.log('⚠️  schema.sql not found. Creating basic tables...');
                await createBasicTables(connection);
            }
        } else {
            console.log(`✅ Found ${tables.length} existing tables in database`);
            console.log('Tables:', tables.map(t => Object.values(t)[0]).join(', '));
        }

        // Test the connection
        const [result] = await connection.query('SELECT 1 + 1 AS solution');
        console.log('🧪 Database test query successful! Result:', result[0].solution);

        console.log('\n✨ Database setup completed successfully!');
        console.log('\n📊 Database Configuration:');
        console.log(`   Host: ${process.env.DB_HOST}`);
        console.log(`   Port: ${process.env.DB_PORT || 3306}`);
        console.log(`   Database: ${process.env.DB_NAME}`);
        console.log(`   User: ${process.env.DB_USER}`);

    } catch (error) {
        console.error('❌ Database setup failed:', error.message);

        if (error.code === 'ECONNREFUSED') {
            console.error('\n💡 Troubleshooting:');
            console.error('   - Make sure MySQL server is running');
            console.error('   - Check if the host and port are correct in .env file');
            console.error('   - Verify MySQL service is started');
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('\n💡 Troubleshooting:');
            console.error('   - Check your database username and password in .env file');
            console.error('   - Make sure the user has proper permissions');
        }

        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

async function createBasicTables(connection) {
    // Create essential tables if schema.sql is not available
    await connection.query(`
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            email VARCHAR(255),
            phone VARCHAR(50),
            role ENUM('admin', 'sub_level', 'manager', 'viewer', 'crew') DEFAULT 'viewer',
            assigned_node_id INT DEFAULT NULL,
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
    `);

    await connection.query(`
        CREATE TABLE IF NOT EXISTS airport_nodes (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            node_type VARCHAR(100) NOT NULL,
            parent_id INT DEFAULT NULL,
            status VARCHAR(50) DEFAULT 'Active',
            passenger_count INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (parent_id) REFERENCES airport_nodes(id) ON DELETE CASCADE
        )
    `);

    console.log('✅ Basic tables created!');
}

// Run the setup
setupDatabase();
