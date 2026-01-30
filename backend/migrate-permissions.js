const mysql = require('mysql2/promise');
require('dotenv').config();

async function createPermissionTables() {
    let connection;

    try {
        // Create connection
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'airport_db_5'
        });

        console.log('✅ Connected to database');

        // Create roles table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS roles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL UNIQUE,
                description TEXT,
                status ENUM('Active', 'Inactive') DEFAULT 'Active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Roles table created');

        // Create permissions table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS permissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                module VARCHAR(50) NOT NULL,
                description TEXT,
                status ENUM('Active', 'Inactive') DEFAULT 'Active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY unique_permission (name, module)
            )
        `);
        console.log('✅ Permissions table created');

        // Create role_permissions junction table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS role_permissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                role_id INT NOT NULL,
                permission_id INT NOT NULL,
                allowed BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
                UNIQUE KEY unique_role_permission (role_id, permission_id)
            )
        `);
        console.log('✅ Role-Permissions junction table created');

        // Seed default roles
        await connection.query(`
            INSERT IGNORE INTO roles (name, description, status) VALUES
            ('Super Admin', 'Full system access with all permissions', 'Active'),
            ('Admin', 'Administrative access to manage users and settings', 'Active'),
            ('Manager', 'Management access to operations and reports', 'Active'),
            ('Pilot', 'Access to flight operations and schedules', 'Active'),
            ('Ground Staff', 'Access to ground operations and passenger services', 'Active'),
            ('Security', 'Access to security and surveillance systems', 'Active'),
            ('Viewer', 'Read-only access to view information', 'Active')
        `);
        console.log('✅ Default roles seeded');

        // Seed default permissions
        await connection.query(`
            INSERT IGNORE INTO permissions (name, module, description, status) VALUES
            -- Users Module
            ('View Users', 'Users', 'View user list and details', 'Active'),
            ('Create Users', 'Users', 'Create new user accounts', 'Active'),
            ('Edit Users', 'Users', 'Modify existing user accounts', 'Active'),
            ('Delete Users', 'Users', 'Remove user accounts', 'Active'),
            
            -- Roles Module
            ('View Roles', 'Roles', 'View role list and details', 'Active'),
            ('Manage Roles', 'Roles', 'Create, edit, and delete roles', 'Active'),
            
            -- Permissions Module
            ('View Permissions', 'Permissions', 'View permission list and details', 'Active'),
            ('Manage Permissions', 'Permissions', 'Create, edit, and delete permissions', 'Active'),
            
            -- Flights Module
            ('View Flights', 'Flights', 'View flight schedules and details', 'Active'),
            ('Create Flights', 'Flights', 'Schedule new flights', 'Active'),
            ('Edit Flights', 'Flights', 'Modify flight schedules', 'Active'),
            ('Cancel Flights', 'Flights', 'Cancel scheduled flights', 'Active'),
            
            -- Operations Module
            ('View Operations', 'Operations', 'View operational data', 'Active'),
            ('Manage Operations', 'Operations', 'Manage airport operations', 'Active'),
            
            -- Ground Operations Module
            ('View Ground Operations', 'Ground Operations', 'View ground operations data', 'Active'),
            ('Manage Ground Operations', 'Ground Operations', 'Manage ground staff and operations', 'Active'),
            
            -- Passengers Module
            ('View Passengers', 'Passengers', 'View passenger information', 'Active'),
            ('Manage Passengers', 'Passengers', 'Manage passenger records and services', 'Active'),
            
            -- Booking Module
            ('View Bookings', 'Booking', 'View booking information', 'Active'),
            ('Manage Bookings', 'Booking', 'Create and modify bookings', 'Active'),
            ('Cancel Bookings', 'Booking', 'Cancel passenger bookings', 'Active'),
            
            -- Reports Module
            ('View Reports', 'Reports', 'View system reports', 'Active'),
            ('Generate Reports', 'Reports', 'Generate custom reports', 'Active'),
            ('Export Reports', 'Reports', 'Export reports to various formats', 'Active'),
            
            -- Settings Module
            ('View Settings', 'Settings', 'View system configuration', 'Active'),
            ('Manage Settings', 'Settings', 'Modify system configuration', 'Active'),
            
            -- Security Module
            ('View Security Logs', 'Security', 'View security and audit logs', 'Active'),
            ('Manage Security', 'Security', 'Manage security settings and access', 'Active'),
            
            -- Maintenance Module
            ('View Maintenance', 'Maintenance', 'View maintenance schedules and logs', 'Active'),
            ('Manage Maintenance', 'Maintenance', 'Schedule and manage maintenance', 'Active')
        `);
        console.log('✅ Default permissions seeded');

        // Assign all permissions to Super Admin role
        const [superAdminRole] = await connection.query(
            "SELECT id FROM roles WHERE name = 'Super Admin'"
        );

        if (superAdminRole.length > 0) {
            const superAdminId = superAdminRole[0].id;

            await connection.query(`
                INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed)
                SELECT ?, id, TRUE FROM permissions
            `, [superAdminId]);

            console.log('✅ All permissions assigned to Super Admin');
        }

        // Assign basic permissions to other roles
        const [adminRole] = await connection.query("SELECT id FROM roles WHERE name = 'Admin'");
        if (adminRole.length > 0) {
            await connection.query(`
                INSERT IGNORE INTO role_permissions (role_id, permission_id, allowed)
                SELECT ?, id, TRUE FROM permissions 
                WHERE module IN ('Users', 'Roles', 'Flights', 'Reports')
            `, [adminRole[0].id]);
            console.log('✅ Permissions assigned to Admin role');
        }

        console.log('\n🎉 Migration completed successfully!');
        console.log('📊 Summary:');
        const [roleCount] = await connection.query('SELECT COUNT(*) as count FROM roles');
        const [permCount] = await connection.query('SELECT COUNT(*) as count FROM permissions');
        const [rpCount] = await connection.query('SELECT COUNT(*) as count FROM role_permissions');

        console.log(`   - Roles: ${roleCount[0].count}`);
        console.log(`   - Permissions: ${permCount[0].count}`);
        console.log(`   - Role-Permission Assignments: ${rpCount[0].count}`);

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        throw error;
    } finally {
        if (connection) {
            await connection.end();
            console.log('\n✅ Database connection closed');
        }
    }
}

// Run the migration
createPermissionTables()
    .then(() => {
        console.log('✨ All done!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('💥 Fatal error:', error);
        process.exit(1);
    });
