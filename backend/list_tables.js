const mysql = require('mysql2/promise');
require('dotenv').config();

async function listTables() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            port: process.env.DB_PORT || 3306,
            database: process.env.DB_NAME
        });
        const [rows] = await connection.query('SHOW TABLES');
        console.log('Tables in ' + process.env.DB_NAME + ':');
        console.log(rows);
        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Failed:', error);
        if (connection) await connection.end();
        process.exit(1);
    }
}

listTables();
