const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function fixDb() {
    let connection;
    try {
        console.log('🚀 Attempting to fix corrupted database...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            port: parseInt(process.env.DB_PORT) || 3306,
        });

        console.log('💥 Dropping entire database...');
        await connection.query(`DROP DATABASE IF EXISTS ${process.env.DB_NAME}`);

        console.log('🏗️  Recreating database...');
        await connection.query(`CREATE DATABASE ${process.env.DB_NAME}`);

        console.log('✅ Database recreated! Now run seeding.');
        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Fix failed:', error);
        if (connection) await connection.end();
        process.exit(1);
    }
}

fixDb();
