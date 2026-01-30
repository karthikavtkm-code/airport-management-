const db = require('./config/db');
async function checkTypes() {
    try {
        const [rows] = await db.query("SELECT DISTINCT node_type FROM airport_nodes");
        console.log('Unique Node Types:', rows.map(r => r.node_type));
        process.exit(0);
    } catch (e) { console.error(e); process.exit(1); }
}
checkTypes();
