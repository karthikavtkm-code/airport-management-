const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '.env') });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'airport_db_5'
};

async function migrate() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database.');

        // Add columns to cabin_crew
        const addColumns = `
            ALTER TABLE cabin_crew 
            ADD COLUMN IF NOT EXISTS username VARCHAR(255) UNIQUE AFTER name,
            ADD COLUMN IF NOT EXISTS password VARCHAR(255) AFTER username,
            ADD COLUMN IF NOT EXISTS gmail VARCHAR(255) UNIQUE AFTER password;
        `;

        try {
            await connection.execute(addColumns);
            console.log('Added login columns to cabin_crew.');
        } catch (e) {
            console.log('Columns might already exist or error:', e.message);
        }

        // Update existing crew with default credentials
        const [crew] = await connection.execute('SELECT id, name FROM cabin_crew WHERE username IS NULL');

        for (const member of crew) {
            const username = member.name.toLowerCase().replace(/\s+/g, '.');
            const hashedPassword = await bcrypt.hash('crew123', 10);
            await connection.execute(
                'UPDATE cabin_crew SET username = ?, password = ? WHERE id = ?',
                [username, hashedPassword, member.id]
            );
            console.log(`Updated credentials for ${member.name}: ${username} / crew123`);
        }

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        if (connection) await connection.end();
    }
}

migrate();
