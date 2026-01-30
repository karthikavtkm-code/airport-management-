const db = require('./config/db');

async function debugNodes() {
    try {
        const [rows] = await db.query('SELECT id, name, node_type, parent_id FROM airport_nodes');
        console.log('Total nodes:', rows.length);
        console.log(JSON.stringify(rows.slice(0, 10), null, 2));
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
debugNodes();
