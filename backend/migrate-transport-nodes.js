const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
    const db = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        console.log('Adding Transport Services nodes...');

        // 1. Add Transport Services under Passenger Services (id: 26)
        const [res1] = await db.query(
            'INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)',
            ['Transport Services', 'Transport Services', 26, 'Active']
        );
        const transportId = res1.insertId;

        // 2. Add Shuttle Bus and Taxi under Transport Services
        await db.query(
            'INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)',
            ['Shuttle Bus Management', 'Shuttle Bus', transportId, 'Active']
        );

        await db.query(
            'INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)',
            ['Taxi Terminal', 'Taxi', transportId, 'Active']
        );

        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Migration failed:', err.message);
    } finally {
        await db.end();
    }
}

migrate();
