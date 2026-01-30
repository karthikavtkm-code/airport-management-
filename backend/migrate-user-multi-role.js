const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'airport_db_5'
};

const MODULE_GROUPS = {
    administration: ['Users', 'Roles', 'Action Control'],
    operations: ['Flights', 'Flight Schedule', 'Aircraft', 'Pilots', 'Cabin Crew', 'Flight Status', 'Flight Routes', 'Origin', 'Destination', 'Stops (Layover)'],
    ground_operations: ['Ground Staff', 'Security Personnel', 'Baggage Handling Personnel', 'Maintenance Personnel', 'Terminal', 'Gates', 'Check-in Counters', 'Runway'],
    passenger_services: ['Passengers', 'Booking', 'Tickets', 'Boarding Pass', 'Seat Assignment', 'Baggage', 'Check-in Bag', 'Lost & Found', 'Lounge', 'Transport Services'],
    safety_security: ['Security Staff', 'Surveillance', 'Emergency Response'],
    monitoring: ['Flight Reports', 'Passenger Reports', 'Delay Reports', 'Revenue Reports']
};

const ALL_MODULES = [].concat(...Object.values(MODULE_GROUPS));

async function setupPermissions() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('🚀 Connected to database for Multi-Role setup...');

        // 1. Create user_roles table
        console.log('🔨 Creating user_roles table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS user_roles (
                user_id INT,
                role_id INT,
                PRIMARY KEY (user_id, role_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
            )
        `);

        // 2. Clear existing role permissions for these specified roles to re-sync
        const rolesToUpdate = ['Super Admin', 'Manager', 'Ground Staff', 'Pilot', 'Security Staff', 'Ticketing', 'Passengers', 'Viewer'];
        console.log('🧹 Clearing old permissions for target roles...');
        await connection.query(`
            DELETE rp FROM role_permissions rp
            JOIN roles r ON rp.role_id = r.id
            WHERE r.name IN (?)
        `, [rolesToUpdate]);

        // Helper to get role ID
        const getRoleId = async (name) => {
            const [rows] = await connection.query('SELECT id FROM roles WHERE name = ?', [name]);
            if (rows.length === 0) {
                const [ins] = await connection.query('INSERT INTO roles (name, description) VALUES (?, ?)', [name, `${name} role`]);
                return ins.insertId;
            }
            return rows[0].id;
        };

        // Helper to grant permissions
        const grant = async (roleName, modules, actions) => {
            const roleId = await getRoleId(roleName);
            for (const mod of modules) {
                for (const act of actions) {
                    const [perms] = await connection.query('SELECT id FROM permissions WHERE module = ? AND name LIKE ?', [mod, `${act}%`]);
                    for (const p of perms) {
                        await connection.query('INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed) VALUES (?, ?, true)', [roleId, p.id]);
                    }
                }
            }
        };

        console.log('🌱 Seeding specific permissions...');

        // Super Admin → All permissions
        await grant('Super Admin', ALL_MODULES, ['View', 'Create', 'Edit', 'Delete']);

        // Manager → View, Create, Edit (Everything except Action Control)
        const managerModules = ALL_MODULES.filter(m => m !== 'Action Control');
        await grant('Manager', managerModules, ['View', 'Create', 'Edit']);

        // Ground Staff → View, Edit (Ground Operations only)
        await grant('Ground Staff', MODULE_GROUPS.ground_operations, ['View', 'Edit']);

        // Pilot → View only (Flights, Flight Schedule, Flight Status)
        await grant('Pilot', ['Operations', 'Flights', 'Flight Schedule', 'Flight Status'], ['View']);

        // Security Staff → View, Create (Safety & Security only)
        await grant('Security Staff', ['Safety & Security', ...MODULE_GROUPS.safety_security], ['View', 'Create']);

        // Ticketing → View, Create, Edit (Passenger Services only)
        await grant('Ticketing', ['Passenger Services', ...MODULE_GROUPS.passenger_services], ['View', 'Create', 'Edit']);

        // Passengers → View only (Booking, Tickets, Boarding Pass)
        await grant('Passengers', ['Passenger Services', 'Booking', 'Tickets', 'Boarding Pass'], ['View']);

        // Viewer → View (All modules read-only)
        await grant('Viewer', ALL_MODULES, ['View']);

        // 3. Migrate existing role string to user_roles table for existing users
        console.log('🔄 Migrating existing single-role assignments to user_roles...');
        const [users] = await connection.query('SELECT id, role FROM users');
        for (const user of users) {
            // Handle old enum names if they exist (e.g. 'admin' vs 'Admin')
            let roleName = user.role;
            if (roleName === 'admin') roleName = 'Super Admin';

            const roleId = await getRoleId(roleName);
            await connection.query('INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)', [user.id, roleId]);
        }

        console.log('✅ Multi-role configuration completed!');
    } catch (error) {
        console.error('❌ Setup failed:', error);
    } finally {
        if (connection) await connection.end();
        process.exit();
    }
}

setupPermissions();
