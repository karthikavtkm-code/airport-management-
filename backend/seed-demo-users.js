const db = require('./config/db');
const bcrypt = require('bcryptjs');

const DEMO_USERS = [
    { username: 'admin', role: 'Super Admin' },
    { username: 'manager', role: 'Manager' },
    { username: 'ground', role: 'Ground Staff' },
    { username: 'pilot', role: 'Pilot' },
    { username: 'security', role: 'Security Staff' },
    { username: 'ticketing', role: 'Ticketing' },
    { username: 'passenger', role: 'Passengers' },
    { username: 'viewer', role: 'Viewer' }
];

async function seedDemoUsers() {
    try {
        const password = 'pass123';
        const hashedPassword = await bcrypt.hash(password, 10);

        console.log('🚀 Seeding demo accounts for all roles...');

        for (const demo of DEMO_USERS) {
            // 1. Insert or update user
            await db.query(`
                INSERT INTO users (username, password, role, status) 
                VALUES (?, ?, ?, 'Active') 
                ON DUPLICATE KEY UPDATE password = ?, role = ?, status = 'Active'
            `, [demo.username, hashedPassword, demo.role, hashedPassword, demo.role]);

            // Get user ID
            const [rows] = await db.query('SELECT id FROM users WHERE username = ?', [demo.username]);
            const userId = rows[0].id;

            // 2. Clear old roles in user_roles
            await db.query('DELETE FROM user_roles WHERE user_id = ?', [userId]);

            // 3. Get Role ID for the demo user
            const [roleRows] = await db.query('SELECT id FROM roles WHERE name = ?', [demo.role]);
            if (roleRows.length > 0) {
                await db.query('INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)', [userId, roleRows[0].id]);
            }

            console.log(`✅ User '${demo.username}' (Role: ${demo.role}) ready.`);
        }

        console.log('\n✨ All demo accounts created successfully!');
        console.log('Password for all accounts: pass123');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

seedDemoUsers();
