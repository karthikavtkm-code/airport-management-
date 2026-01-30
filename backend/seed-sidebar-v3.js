const mysql = require('mysql2/promise');
require('dotenv').config();

const hierarchy = {
    name: 'Airport / International Hub',
    type: 'Airport',
    children: [
        { name: 'Dashboard', type: 'Dashboard' },
        {
            name: 'Administration',
            type: 'Administration',
            children: [
                { name: 'Users', type: 'Users' },
                { name: 'Roles', type: 'Roles' },
                { name: 'Permissions', type: 'Permissions' }
            ]
        },
        {
            name: 'Operations',
            type: 'Operations',
            children: [
                { name: 'Flights', type: 'Flights' },
                { name: 'Aircraft', type: 'Aircraft' },
                { name: 'Crew', type: 'Crew' }
            ]
        },
        {
            name: 'Ground Operations',
            type: 'Ground Operations',
            children: [
                {
                    name: 'Infrastructure',
                    type: 'Infrastructure',
                    children: [
                        { name: 'Terminals', type: 'Terminals' },
                        { name: 'Gates', type: 'Gates' },
                        { name: 'Runways', type: 'Runways' }
                    ]
                },
                { name: 'Ground Staff', type: 'Ground Staff' }
            ]
        },
        {
            name: 'Passenger Services',
            type: 'Passenger Services',
            children: [
                { name: 'Passenger', type: 'Passenger' },
                { name: 'Baggage', type: 'Baggage' }
            ]
        },
        { name: 'Reports & Monitoring', type: 'Reports & Monitoring' }
    ]
};

async function seedSidebar() {
    let connection;
    try {
        console.log('🔗 Connecting to database...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306,
            multipleStatements: true
        });

        // Disable FK checks to allow truncate
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        console.log('🧹 Truncating airport_nodes...');
        await connection.query('TRUNCATE TABLE airport_nodes');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        console.log('🌱 Seeding nodes...');

        // Recursive function to insert nodes
        async function insertNode(node, parentId = null) {
            const [result] = await connection.query(
                'INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)',
                [node.name, node.type, parentId, 'Active']
            );
            const nodeId = result.insertId;

            if (node.children && node.children.length > 0) {
                for (const child of node.children) {
                    await insertNode(child, nodeId);
                }
            }
        }

        await insertNode(hierarchy);

        console.log('✅ Sidebar nodes seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

seedSidebar();
