const mysql = require('mysql2/promise');
require('dotenv').config();

async function updateNodeTypes() {
    let connection;

    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'airport_db_5'
        });

        console.log('✅ Connected to database');

        // Update the airport_nodes table to include Administration node types
        await connection.query(`
            ALTER TABLE airport_nodes 
            MODIFY COLUMN node_type VARCHAR(100) NOT NULL
        `);

        console.log('✅ Changed node_type from ENUM to VARCHAR to support dynamic types');

        console.log('\n🎉 Update completed successfully!');

    } catch (error) {
        console.error('❌ Update failed:', error.message);
        throw error;
    } finally {
        if (connection) {
            await connection.end();
            console.log('✅ Database connection closed');
        }
    }
}

updateNodeTypes()
    .then(() => {
        console.log('✨ All done!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('💥 Fatal error:', error);
        process.exit(1);
    });
