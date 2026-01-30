const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixPermissions() {
    let connection;
    try {
        console.log('🔗 Connecting to database...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });

        // 1. Define missing Parent Modules
        const MISSING_MODULES = [
            'Administration',
            'Operations',
            'Ground Operations',
            'Passenger Services',
            'Safety & Security',
            'Reports & Monitoring'
        ];

        const ACTIONS = ['View', 'Create', 'Edit', 'Delete'];

        console.log('🌱 Seeding missing permissions...');
        for (const module of MISSING_MODULES) {
            for (const action of ACTIONS) {
                const permName = `${action} ${module}`;
                const desc = `Allows user to ${action.toLowerCase()} items in ${module} module`;
                await connection.query(
                    'INSERT IGNORE INTO permissions (name, module, description) VALUES (?, ?, ?)',
                    [permName, module, desc]
                );
            }
        }

        // 2. Grant to Super Admin
        console.log('⭐ Granting parent module permissions to Super Admin...');
        const [role] = await connection.query('SELECT id FROM roles WHERE name = "Super Admin"');
        const roleId = role[0].id;

        for (const module of MISSING_MODULES) {
            for (const action of ACTIONS) {
                const permName = `${action} ${module}`;
                const [perm] = await connection.query('SELECT id FROM permissions WHERE name = ?', [permName]);
                if (perm.length > 0) {
                    await connection.query(
                        'INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed) VALUES (?, ?, true)',
                        [roleId, perm[0].id]
                    );
                }
            }
        }

        console.log('✅ Permissions fully updated!');
        process.exit(0);

    } catch (error) {
        console.error('❌ Failed:', error);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

fixPermissions();
