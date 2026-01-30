const db = require('./config/db');

const HUBS = [
    'Operations',
    'Ground Operations',
    'Passenger Services',
    'Safety & Security',
    'Reports & Monitoring',
    'Administration'
];

const ACTIONS = ['View', 'Create', 'Edit', 'Delete'];

async function seedHubPermissions() {
    try {
        console.log('🚀 Seeding Hub-level permissions...');

        for (const hub of HUBS) {
            for (const action of ACTIONS) {
                const permName = `${action} ${hub}`;
                await db.query(
                    'INSERT IGNORE INTO permissions (name, module, description) VALUES (?, ?, ?)',
                    [permName, hub, `${action} permission for ${hub} hub`]
                );
            }
        }

        // Grant these to Super Admin
        const [superAdminRole] = await db.query("SELECT id FROM roles WHERE name = 'Super Admin'");
        if (superAdminRole.length > 0) {
            const roleId = superAdminRole[0].id;
            await db.query(`
                INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed)
                SELECT ?, id, true FROM permissions 
                WHERE module IN (?)
            `, [roleId, HUBS]);
        }

        // Specifically for Pilot -> View Operations
        const [pilotRole] = await db.query("SELECT id FROM roles WHERE name = 'Pilot'");
        if (pilotRole.length > 0) {
            const [viewOpsPerm] = await db.query("SELECT id FROM permissions WHERE name = 'View Operations'");
            if (viewOpsPerm.length > 0) {
                await db.query("INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed) VALUES (?, ?, true)",
                    [pilotRole[0].id, viewOpsPerm[0].id]);
            }
        }

        // Specifically for Ground Staff -> View Ground Operations
        const [groundRole] = await db.query("SELECT id FROM roles WHERE name = 'Ground Staff'");
        if (groundRole.length > 0) {
            const [viewGrdPerm] = await db.query("SELECT id FROM permissions WHERE name = 'View Ground Operations'");
            if (viewGrdPerm.length > 0) {
                await db.query("INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed) VALUES (?, ?, true)",
                    [groundRole[0].id, viewGrdPerm[0].id]);
            }
        }

        // Specifically for Security Staff -> View Safety & Security
        const [secRole] = await db.query("SELECT id FROM roles WHERE name = 'Security Staff'");
        if (secRole.length > 0) {
            const [viewSecPerm] = await db.query("SELECT id FROM permissions WHERE name = 'View Safety & Security'");
            if (viewSecPerm.length > 0) {
                await db.query("INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed) VALUES (?, ?, true)",
                    [secRole[0].id, viewSecPerm[0].id]);
            }
        }

        console.log('✅ Hub permissions seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding hubs failed:', error);
        process.exit(1);
    }
}

seedHubPermissions();
