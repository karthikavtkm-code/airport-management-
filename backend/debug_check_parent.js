const mysql = require('mysql2/promise');
require('dotenv').config();

async function check() {
    try {
        const conn = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
            database: process.env.DB_NAME || 'airport_db_5',
            port: process.env.DB_PORT || 3306
        });

        const [roots] = await conn.execute("SELECT id FROM airport_nodes WHERE parent_id IS NULL");
        console.log("ROOT IDs:", roots.map(r => r.id));

        const [reps] = await conn.execute("SELECT id, parent_id FROM airport_nodes WHERE name = 'Reports & Monitoring'");
        console.log("REPORT NODES:", reps);

        if (reps.length > 0) {
            const p = reps[0].parent_id;
            console.log("Report Parent ID:", p);
            const match = roots.find(r => r.id === p);
            console.log("Parent matches a Root?", !!match);
        }
        await conn.end();
    } catch (e) { console.error(e); }
}
check();
