const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'airport_db_5'
};

const demoUsers = [
    {
        name: 'System Admin',
        username: 'admin_demo',
        role: 'Admin',
        department: 'Administration'
    },
    {
        name: 'Captain Sarah',
        username: 'crew_demo',
        role: 'Crew',
        department: 'Operations'
    },
    {
        name: 'Ground Officer Mike',
        username: 'ground_demo',
        role: 'Ground Staff',
        department: 'Ground Operations'
    },
    {
        name: 'Security Chief David',
        username: 'security_demo',
        role: 'Security',
        department: 'Safety & Security'
    },
    {
        name: 'John Traveler',
        username: 'pax_demo',
        role: 'Passenger',
        department: 'Passenger Services'
    }
];

const seedDemoUsers = async () => {
    let connection;
    try {
        console.log('Connecting to database...');
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to ' + dbConfig.database);

        const password = await bcrypt.hash('password123', 10);

        // Ensure users exist or update them
        for (const user of demoUsers) {
            const [rows] = await connection.query('SELECT id FROM users WHERE username = ?', [user.username]);

            if (rows.length > 0) {
                // Update existing
                await connection.query(
                    'UPDATE users SET role = ?, department = ?, name = ? WHERE username = ?',
                    [user.role, user.department, user.name, user.username]
                );
                console.log(`Updated user: ${user.username} (${user.role})`);
            } else {
                // Insert new
                await connection.query(
                    `INSERT INTO users (name, email, phone, username, password, role, department, status, created_at) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, 'Active', NOW())`,
                    [user.name, `${user.username}@aerolink.demo`, '+1-555-0000', user.username, password, user.role, user.department]
                );
                console.log(`Created user: ${user.username} (${user.role})`);
            }
        }

        console.log('----------------------------------------');
        console.log('DEMO CREDENTIALS SEEDED SUCCESSFULLY');
        console.log('Password for all: password123');
        console.log('----------------------------------------');

    } catch (error) {
        console.error('Seeding Failed:', error);
    } finally {
        if (connection) await connection.end();
    }
};

seedDemoUsers();
