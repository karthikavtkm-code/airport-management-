const db = require('./config/db');

async function checkUsers() {
    try {
        const [rows] = await db.query('SELECT id, username, role, assigned_node_id FROM users');
        console.log('JSON_START' + JSON.stringify(rows) + 'JSON_END');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkUsers();
