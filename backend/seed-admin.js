const db = require('./config/db');
const bcrypt = require('bcryptjs');

async function seedAdmin() {
    try {
        const username = 'admin';
        const password = 'admin123';
        const hashedPassword = await bcrypt.hash(password, 10);

        // 1. Insert into users table
        const [userResult] = await db.query(
            'INSERT INTO users (username, password, role, status) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE password = ?, role = ?, status = ?',
            [username, hashedPassword, 'Super Admin', 'Active', hashedPassword, 'Super Admin', 'Active']
        );

        // Get user ID (either from insert or existing)
        const [rows] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
        const userId = rows[0].id;

        // 2. Get Super Admin Role ID
        const [roleRows] = await db.query('SELECT id FROM roles WHERE name = ?', ['Super Admin']);
        if (roleRows.length > 0) {
            const roleId = roleRows[0].id;

            // 3. Assign role in user_roles
            await db.query(
                'INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)',
                [userId, roleId]
            );
        }

        console.log('✅ Admin user created/reset successfully!');
        console.log('Username: admin');
        console.log('Password: admin123');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding admin:', error);
        process.exit(1);
    }
}

seedAdmin();
