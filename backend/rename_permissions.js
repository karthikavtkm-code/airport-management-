const mysql = require('mysql2/promise');
require('dotenv').config();

async function renameNode() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
            database: process.env.DB_NAME || 'airport_db_5'
        });

        console.log("Updating node name...");
        const [result] = await connection.execute(
            "UPDATE airport_nodes SET name='Action Control' WHERE node_type='Permissions'"
        );
        console.log(`Updated ${result.affectedRows} rows.`);

    } catch (err) {
        console.error(err);
    } finally {
        if (connection) await connection.end();
    }
}

renameNode();
