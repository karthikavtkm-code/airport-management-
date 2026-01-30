const mysql = require('mysql2/promise');
require('dotenv').config();

async function findGhostNodes() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });

        const [rows] = await connection.query('SELECT * FROM airport_nodes WHERE name LIKE "%gfds%" OR name LIKE "%trefds%"');
        console.log('Found nodes:', JSON.stringify(rows, null, 2));

        if (rows.length > 0) {
            const ids = rows.map(r => r.id);
            console.log('Deleting node IDs:', ids);
            await connection.query('DELETE FROM airport_nodes WHERE id IN (?)', [ids]);
            console.log('✅ Deleted successfully');
        } else {
            console.log('No nodes found matching the criteria.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        if (connection) await connection.end();
    }
}

findGhostNodes();
