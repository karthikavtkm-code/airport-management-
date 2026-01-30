const db = require('./config/db');

async function check() {
    try {
        console.log('Testing DB connection...');
        const [rows] = await db.query('SELECT 1 as val');
        console.log('Connection successful:', rows);
        process.exit(0);
    } catch (e) {
        console.error('Connection failed:', e);
        process.exit(1);
    }
}

// Timeout after 5 seconds
setTimeout(() => {
    console.error('Timeout: Database is not responding.');
    process.exit(1);
}, 5000);

check();
