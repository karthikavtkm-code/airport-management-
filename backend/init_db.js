const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDb() {
    let connection;
    try {
        console.log('🚀 Connecting to MySQL...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            port: parseInt(process.env.DB_PORT) || 3306,
        });

        console.log('🔨 Creating database...');
        await connection.query('CREATE DATABASE IF NOT EXISTS airport_db_5');
        await connection.query('USE airport_db_5');

        console.log('📖 Reading schema.sql...');
        const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

        // Remove comments and split by semicolon, excluding the USE and CREATE DATABASE if they are there
        const statements = schema
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0 && !s.startsWith('--') && !s.toUpperCase().startsWith('USE ') && !s.toUpperCase().startsWith('CREATE DATABASE '));

        console.log(`🔨 Executing ${statements.length} statements...`);

        for (let i = 0; i < statements.length; i++) {
            try {
                await connection.query(statements[i]);
            } catch (err) {
                console.error(`❌ Error in statement ${i + 1}:`);
                console.error(statements[i]);
                console.error(err.message);
                // Continue or abort? Let's abort for now to see what's wrong.
                throw err;
            }
        }

        console.log('✅ Database and tables created successfully!');
        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Initialization failed!');
        if (connection) await connection.end();
        process.exit(1);
    }
}

initDb();
