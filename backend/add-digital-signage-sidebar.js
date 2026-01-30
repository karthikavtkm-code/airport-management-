const mysql = require('mysql2/promise');
require('dotenv').config();

async function addAdsManagerToSidebar() {
    let connection;

    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });

        console.log('✅ Connected to database');

        // Check if "Digital Signage" already exists
        const [existing] = await connection.query(
            'SELECT id FROM airport_nodes WHERE name = ? AND parent_id = ?',
            ['Digital Signage', 2] // parent_id 2 is Administration
        );

        if (existing.length > 0) {
            console.log('ℹ️  Digital Signage node already exists');
            await connection.end();
            return;
        }

        // Add "Digital Signage" under Administration
        const [result] = await connection.query(
            `INSERT INTO airport_nodes (name, node_type, parent_id, status)
             VALUES (?, ?, ?, ?)`,
            ['Digital Signage', 'Digital Signage', 2, 'Active']
        );

        console.log('✅ Added "Digital Signage" to sidebar');
        console.log(`   - Node ID: ${result.insertId}`);
        console.log(`   - Parent: Administration (ID: 2)`);

    } catch (error) {
        console.error('❌ Error adding Digital Signage node:', error);
        throw error;
    } finally {
        if (connection) {
            await connection.end();
            console.log('🔌 Database connection closed');
        }
    }
}

addAdsManagerToSidebar();
