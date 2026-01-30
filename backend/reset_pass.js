const db = require('./config/db');
const bcrypt = require('bcryptjs');

async function resetPasswords() {
    try {
        console.log('Hashing passwords...');
        const adminHash = await bcrypt.hash('admin123', 10);
        const subHash = await bcrypt.hash('sub123', 10);

        console.log('Resetting admin...');
        await db.query('UPDATE users SET password = ? WHERE username = "admin"', [adminHash]);

        console.log('Checking for Terminal node...');
        const [nodes] = await db.query('SELECT id FROM airport_nodes WHERE node_type = "Terminal" LIMIT 1');
        let terminalId = null;
        if (nodes.length > 0) {
            terminalId = nodes[0].id;
        } else {
            console.log('No Terminal found, creating one...');
            const [airport] = await db.query('SELECT id FROM airport_nodes WHERE node_type = "Airport" LIMIT 1');
            if (airport.length > 0) {
                const [result] = await db.query('INSERT INTO airport_nodes (name, node_type, parent_id) VALUES (?, ?, ?)', ['Terminal A', 'Terminal', airport[0].id]);
                terminalId = result.insertId;
            }
        }

        if (terminalId) {
            console.log('Creating/Updating manager user...');
            await db.query(`
                INSERT INTO users (username, password, role, assigned_node_id) 
                VALUES ('manager', ?, 'sub_level', ?)
                ON DUPLICATE KEY UPDATE password = VALUES(password), assigned_node_id = VALUES(assigned_node_id)
            `, [subHash, terminalId]);
        }

        console.log('Done.');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

resetPasswords();
