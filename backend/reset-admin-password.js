const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function resetAdmin() {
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

        const password = 'admin123';
        const hashedPassword = await bcrypt.hash(password, 10);

        console.log('🔑 Resetting admin password...');

        // Check if admin exists
        const [users] = await connection.query('SELECT id FROM users WHERE username = "admin"');

        if (users.length > 0) {
            // Update
            await connection.query('UPDATE users SET password = ? WHERE username = "admin"', [hashedPassword]);
            console.log('✅ Admin password updated to: admin123');
        } else {
            // Create
            console.log('⚠️ Admin user not found. Creating...');
            await connection.query(
                'INSERT INTO users (username, password, role, status) VALUES (?, ?, ?, ?)',
                ['admin', hashedPassword, 'Super Admin', 'Active']
            );
            console.log('✅ Admin user created with password: admin123');

            // Also ensure role mapping exists
            const [newAdmin] = await connection.query('SELECT id FROM users WHERE username = "admin"');
            const [role] = await connection.query('SELECT id FROM roles WHERE name = "Super Admin"');
            if (role.length > 0) {
                await connection.query('INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)', [newAdmin[0].id, role[0].id]);
                console.log('✅ Admin assigned to Super Admin role');
            }
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Failed:', error);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

resetAdmin();
