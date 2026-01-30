const mysql = require('mysql2/promise');
require('dotenv').config();

async function debug() {
    try {
        const conn = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
            database: process.env.DB_NAME || 'airport_db_5',
            port: process.env.DB_PORT || 3306
        });

        console.log("--- ROOT NODES (parent_id is NULL) ---");
        const [roots] = await conn.execute("SELECT * FROM airport_nodes WHERE parent_id IS NULL");
        console.log(roots.map(r => `${r.id}: ${r.name} (${r.node_type})`));

        for (const root of roots) {
            console.log(`\n--- CHILDREN OF ${root.name} (${root.id}) ---`);
            const [children] = await conn.execute("SELECT * FROM airport_nodes WHERE parent_id = ?", [root.id]);
            // Limit output
            const names = children.map(c => `${c.id}: ${c.name}`).join(', ');
            console.log(names);
        }

        console.log("\n--- REPORTS NODE ---");
        const [rep] = await conn.execute("SELECT * FROM airport_nodes WHERE name = 'Reports & Monitoring'");
        console.log(rep);

        await conn.end();
    } catch (e) { console.error(e); }
}
debug();
