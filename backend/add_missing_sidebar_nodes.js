const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixNodes() {
    let connection;
    try {
        console.log('Connecting...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
            database: process.env.DB_NAME || 'airport_db_5',
            port: process.env.DB_PORT || 3306
        });

        console.log('Checking for Reports & Monitoring...');

        // 1. Get Airport ID
        const [rows] = await connection.execute("SELECT id FROM airport_nodes WHERE node_type='Airport' LIMIT 1");
        if (rows.length === 0) throw new Error("No Airport node found!");
        const airportId = rows[0].id;

        // 2. Add Reports & Monitoring
        const [rep] = await connection.execute("SELECT id FROM airport_nodes WHERE name='Reports & Monitoring' AND parent_id=?", [airportId]);
        let repId;
        if (rep.length === 0) {
            console.log("Adding Reports & Monitoring node...");
            const [res] = await connection.execute(
                "INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)",
                ['Reports & Monitoring', 'Reports & Monitoring', airportId, 'Active']
            );
            repId = res.insertId;
        } else {
            console.log("Reports & Monitoring already exists.");
            repId = rep[0].id;
        }

        // 3. Add Children
        const children = [
            { name: 'Flight Reports', type: 'Flight Reports' },
            { name: 'Passenger Reports', type: 'Passenger Reports' },
            { name: 'Delay Reports', type: 'Delay Reports' },
            { name: 'Revenue Reports', type: 'Revenue Reports' }
        ];

        for (const child of children) {
            const [c] = await connection.execute("SELECT id FROM airport_nodes WHERE name=? AND parent_id=?", [child.name, repId]);
            if (c.length === 0) {
                console.log(`Adding ${child.name}...`);
                await connection.execute(
                    "INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)",
                    [child.name, child.type, repId, 'Active']
                );
            }
        }


        // 4. Add Permissions under Administration
        console.log('Checking for Administration -> Permissions...');

        // Find Administration Node
        const [adminRows] = await connection.execute("SELECT id FROM airport_nodes WHERE node_type='Administration' LIMIT 1");
        let adminId;

        if (adminRows.length === 0) {
            console.log("Administration node not found. Creating...");
            const [res] = await connection.execute(
                "INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)",
                ['Administration', 'Administration', airportId, 'Active']
            );
            adminId = res.insertId;
        } else {
            adminId = adminRows[0].id;
        }

        // Check/Add Permissions
        const [permRows] = await connection.execute("SELECT id FROM airport_nodes WHERE node_type='Permissions' AND parent_id=?", [adminId]);

        if (permRows.length === 0) {
            console.log("Adding Permissions node...");
            await connection.execute(
                "INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)",
                ['Action Control', 'Permissions', adminId, 'Active']
            );
        } else {
            console.log("Permissions node already exists.");
        }

        console.log("✅ Done!");
    } catch (err) {
        console.error(err);
    } finally {
        if (connection) await connection.end();
    }
}

fixNodes();
