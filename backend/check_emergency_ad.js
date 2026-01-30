const mysql = require('mysql2/promise');
require('dotenv').config();

async function check() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });
        const [ads] = await connection.query("SELECT id, title, content_url FROM airport_ads WHERE title = 'Emergency Response Training'");
        console.log(JSON.stringify(ads, null, 2));
    } catch (err) {
        console.error(err);
    } finally {
        if (connection) await connection.end();
    }
}
check();
