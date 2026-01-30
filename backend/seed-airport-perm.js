const db = require('./config/db');

async function seedAirportPermission() {
    try {
        console.log('Seeding Airport permission...');

        // 1. Ensure permission exists
        await db.query(`
            INSERT IGNORE INTO permissions (name, module, description, status) 
            VALUES ('View Airport', 'Airport', 'View the root airport dashboard', 'Active')
        `);

        // 2. Get IDs
        const [permRows] = await db.query('SELECT id FROM permissions WHERE name = ?', ['View Airport']);
        const permId = permRows[0].id;

        const [roleRows] = await db.query("SELECT id FROM roles WHERE name IN ('Super Admin', 'Admin')");

        // 3. Assign to roles
        for (const role of roleRows) {
            await db.query(`
                INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed) 
                VALUES (?, ?, TRUE)
            `, [role.id, permId]);
        }

        console.log('✅ Airport permission seeded and assigned to Super Admin and Admin.');
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

seedAirportPermission();
