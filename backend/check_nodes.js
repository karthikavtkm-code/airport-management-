const db = require('./config/db');

async function checkNodes() {
    try {
        const [rows] = await db.query('SELECT id, name, node_type FROM airport_nodes');
        console.log('JSON_START' + JSON.stringify(rows) + 'JSON_END');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkNodes();
