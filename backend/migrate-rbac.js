const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'airport_db_5'
};

const ROLES = [
    'Admin', 'Manager', 'Ground Staff', 'Pilot',
    'Security', 'Super Admin', 'Ticketing', 'Viewer'
];

const MODULES = [
    // Administration
    'Users', 'Roles', 'Action Control',
    // Operations
    'Flights', 'Flight Schedule', 'Aircraft', 'Pilots', 'Cabin Crew',
    'Flight Status', 'Flight Routes', 'Origin', 'Destination', 'Stops (Layover)',
    // Ground Operations
    'Ground Staff', 'Security Personnel', 'Baggage Handling Personnel',
    'Maintenance Personnel', 'Terminal', 'Gates', 'Check-in Counters', 'Runway',
    // Passenger Services
    'Passengers', 'Booking', 'Tickets', 'Boarding Pass', 'Seat Assignment',
    'Baggage', 'Check-in Bag', 'Lost & Found', 'Lounge', 'Transport Services',
    // Safety & Security
    'Security Staff', 'Surveillance', 'Emergency Response',
    // Reports & Monitoring
    'Flight Reports', 'Passenger Reports', 'Delay Reports', 'Revenue Reports'
];

const ACTIONS = ['View', 'Create', 'Edit', 'Delete'];

async function migrate() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('🚀 Connected to database for RBAC migration...');

        // 1. Create Tables
        console.log('🔨 Creating RBAC tables...');

        await connection.query(`
            CREATE TABLE IF NOT EXISTS roles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) UNIQUE NOT NULL,
                description TEXT,
                status ENUM('Active', 'Inactive') DEFAULT 'Active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS permissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                module VARCHAR(100) NOT NULL,
                description TEXT,
                status ENUM('Active', 'Inactive') DEFAULT 'Active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY module_name (module, name)
            )
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS role_permissions (
                role_id INT,
                permission_id INT,
                allowed BOOLEAN DEFAULT TRUE,
                PRIMARY KEY (role_id, permission_id),
                FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
            )
        `);

        // 2. Seed Roles
        console.log('🌱 Seeding roles...');
        for (const roleName of ROLES) {
            await connection.query(
                'INSERT IGNORE INTO roles (name, description) VALUES (?, ?)',
                [roleName, `${roleName} access level`]
            );
        }

        // 3. Seed Permissions
        console.log('🌱 Seeding permissions for all modules...');
        for (const module of MODULES) {
            for (const action of ACTIONS) {
                const permName = `${action} ${module}`;
                const desc = `Allows user to ${action.toLowerCase()} items in ${module} module`;
                await connection.query(
                    'INSERT IGNORE INTO permissions (name, module, description) VALUES (?, ?, ?)',
                    [permName, module, desc]
                );
            }
        }

        // 4. Grant All Permissions to Super Admin & Admin by default
        console.log('⭐ Granting initial permissions to Super Admin and Admin...');
        const [superAdminRole] = await connection.query('SELECT id FROM roles WHERE name = "Super Admin"');
        const [adminRole] = await connection.query('SELECT id FROM roles WHERE name = "Admin"');
        const [allPerms] = await connection.query('SELECT id FROM permissions');

        if (superAdminRole.length > 0) {
            for (const perm of allPerms) {
                await connection.query(
                    'INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed) VALUES (?, ?, ?)',
                    [superAdminRole[0].id, perm.id, true]
                );
            }
        }

        if (adminRole.length > 0) {
            for (const perm of allPerms) {
                await connection.query(
                    'INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed) VALUES (?, ?, ?)',
                    [adminRole[0].id, perm.id, true]
                );
            }
        }

        console.log('✅ RBAC migration and seeding completed successfully!');
    } catch (error) {
        console.error('❌ Migration failed:', error);
    } finally {
        if (connection) await connection.end();
        process.exit();
    }
}

migrate();
