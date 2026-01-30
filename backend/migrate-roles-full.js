const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'airport_db_5'
};

const migrateRoles = async () => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database for Role migration...');

        // 1. Create ROLES table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS roles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(50) UNIQUE NOT NULL,
                description TEXT,
                status ENUM('Active', 'Inactive') DEFAULT 'Active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log("Verified 'roles' table.");

        // 2. Insert default roles if they don't exist
        const defaultRoles = [
            { name: 'Super Admin', description: 'Full system access with all permissions' },
            { name: 'Admin', description: 'Administrative access to manage users and operations' },
            { name: 'Manager', description: 'Operational management and oversight capabilities' },
            { name: 'Pilot', description: 'Flight crew with access to flight operations' },
            { name: 'Ground Staff', description: 'Ground operations and baggage handling staff' },
            { name: 'Security', description: 'Security personnel with safety and surveillance access' },
            { name: 'Ticketing', description: 'Ticketing and passenger service representatives' }
        ];

        for (const role of defaultRoles) {
            try {
                await connection.query(
                    'INSERT INTO roles (name, description) VALUES (?, ?)',
                    [role.name, role.description]
                );
                console.log(`Added role: ${role.name}`);
            } catch (err) {
                if (err.code === 'ER_DUP_ENTRY') console.log(`Role already exists: ${role.name}`);
                else console.error(`Error adding role ${role.name}:`, err.message);
            }
        }

        // 3. Create PERMISSIONS table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS permissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                module VARCHAR(50) NOT NULL,
                action VARCHAR(50) NOT NULL,
                name VARCHAR(100) NOT NULL,
                description TEXT,
                UNIQUE KEY unique_permission (module, action)
            )
        `);
        console.log("Verified 'permissions' table.");

        // 4. Create ROLE_PERMISSIONS table (Join table)
        await connection.query(`
            CREATE TABLE IF NOT EXISTS role_permissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                role_id INT NOT NULL,
                permission_id INT NOT NULL,
                allowed BOOLEAN DEFAULT TRUE,
                FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
                FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
                UNIQUE KEY unique_role_perm (role_id, permission_id)
            )
        `);
        console.log("Verified 'role_permissions' table.");

        console.log('Role migration and seeding completed.');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        if (connection) await connection.end();
    }
};

migrateRoles();
