const db = require('./config/db');

async function checkAdmin() {
    try {
        const [rows] = await db.query('SELECT username, password FROM users WHERE username = "admin"');
        console.log('Admin Info:', rows);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkAdmin();
