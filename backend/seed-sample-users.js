const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'airport_db_5'
};

const sampleUsers = [
    {
        name: 'John Doe',
        email: 'john@aerolink.com',
        phone: '+1-555-0101',
        username: 'johndoe',
        role: 'Admin',
        department: 'IT',
        status: 'Active',
        created_at: '2024-01-15 08:00:00'
    },
    {
        name: 'Sarah Miller',
        email: 'sarah@aerolink.com',
        phone: '+1-555-0102',
        username: 'sarahm',
        role: 'Manager',
        department: 'Operations',
        status: 'Active',
        created_at: '2024-01-10 09:30:00'
    },
    {
        name: 'Mike Ross',
        email: 'mike@aerolink.com',
        phone: '+1-555-0103',
        username: 'mikeross',
        role: 'User',
        department: 'Ground Operations',
        status: 'Inactive',
        created_at: '2024-01-05 14:20:00'
    },
    {
        name: 'Emily Chen',
        email: 'emily@aerolink.com',
        phone: '+1-555-0104',
        username: 'emilyc',
        role: 'User',
        department: 'Passenger Services',
        status: 'Active',
        created_at: '2026-01-20 11:15:00'
    },
    {
        name: 'David Kim',
        email: 'david@aerolink.com',
        phone: '+1-555-0105',
        username: 'davidk',
        role: 'Manager',
        department: 'Safety & Security',
        status: 'Active',
        created_at: '2024-01-12 16:45:00'
    },
    {
        name: 'Jessica Pearson',
        email: 'jessica@aerolink.com',
        phone: '+1-555-0106',
        username: 'jessicap',
        role: 'Super Admin',
        department: 'Administration',
        status: 'Active',
        created_at: '2024-01-01 10:00:00'
    },
    {
        name: 'Louis Litt',
        email: 'louis@aerolink.com',
        phone: '+1-555-0107',
        username: 'louisl',
        role: 'Manager',
        department: 'Finance',
        status: 'Active',
        created_at: '2024-01-08 13:00:00'
    }
];

const seedUsers = async () => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database for User seeding...');

        const password = await bcrypt.hash('password123', 10);

        for (const user of sampleUsers) {
            // Check if user exists
            const [existing] = await connection.query('SELECT id FROM users WHERE username = ?', [user.username]);

            if (existing.length === 0) {
                await connection.query(
                    `INSERT INTO users (name, email, phone, username, password, role, department, status, created_at) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [user.name, user.email, user.phone, user.username, password, user.role, user.department, user.status, user.created_at]
                );
                console.log(`Added user: ${user.name}`);
            } else {
                console.log(`Skipped existing user: ${user.name}`);
            }
        }

        console.log('Sample users seeding completed.');

    } catch (error) {
        console.error('Seeding failed:', error);
    } finally {
        if (connection) await connection.end();
    }
};

seedUsers();
