const mysql = require('mysql2/promise');
require('dotenv').config();

const hierarchy = {
    name: 'Main Airport',
    type: 'Airport',
    children: [
        {
            name: 'Administration',
            type: 'Administration',
            children: [
                { name: 'User Management', type: 'Users' },
                { name: 'Role Management', type: 'Roles' },
                { name: 'Action Control', type: 'Permissions' }
            ]
        },
        {
            name: 'Operations',
            type: 'Operations',
            children: [
                {
                    name: 'Flights',
                    type: 'Flights',
                    children: [
                        { name: 'Flight Schedule', type: 'Flight Schedule' },
                        { name: 'Aircraft', type: 'Aircraft' },
                        { name: 'Pilots', type: 'Pilots' },
                        { name: 'Cabin Crew', type: 'Cabin Crew' },
                        { name: 'Flight Status', type: 'Flight Status' }
                    ]
                },
                {
                    name: 'Flight Routes',
                    type: 'Flight Routes',
                    children: [
                        { name: 'Origin', type: 'Origin' },
                        { name: 'Destination', type: 'Destination' },
                        { name: 'Stops (Layover)', type: 'Stops (Layover)' }
                    ]
                }
            ]
        },
        {
            name: 'Ground Operations',
            type: 'Ground Operations',
            children: [
                {
                    name: 'Ground Staff',
                    type: 'Ground Staff',
                    children: [
                        { name: 'Security Personnel', type: 'Security Personnel' },
                        { name: 'Baggage Handling Personnel', type: 'Baggage Handling Personnel' },
                        { name: 'Maintenance Personnel', type: 'Maintenance Personnel' }
                    ]
                },
                {
                    name: 'Terminal',
                    type: 'Terminal',
                    children: [
                        { name: 'Gates', type: 'Gates' },
                        { name: 'Check-in Counters', type: 'Check-in Counters' }
                    ]
                },
                { name: 'Runway', type: 'Runway' }
            ]
        },
        {
            name: 'Passenger Services',
            type: 'Passenger Services',
            children: [
                {
                    name: 'Passengers',
                    type: 'Passengers',
                    children: [
                        { name: 'Booking', type: 'Booking' },
                        { name: 'Tickets', type: 'Tickets' },
                        { name: 'Boarding Pass', type: 'Boarding Pass' },
                        { name: 'Seat Assignment', type: 'Seat Assignment' }
                    ]
                },
                {
                    name: 'Baggage',
                    type: 'Baggage',
                    children: [
                        { name: 'Check-in Bag', type: 'Check-in Bag' },
                        { name: 'Lost & Found', type: 'Lost & Found' }
                    ]
                },
                { name: 'Lounge', type: 'Lounge' },
                {
                    name: 'Transport Services',
                    type: 'Transport Services',
                    children: [
                        { name: 'Taxi', type: 'Taxi' },
                        { name: 'Shuttle Bus', type: 'Shuttle Bus' }
                    ]
                }
            ]
        },
        {
            name: 'Safety & Security',
            type: 'Safety & Security',
            children: [
                { name: 'Security Staff', type: 'Security Staff' },
                { name: 'Surveillance', type: 'Surveillance' },
                { name: 'Emergency Response', type: 'Emergency Response' }
            ]
        },
        {
            name: 'Reports & Monitoring',
            type: 'Reports & Monitoring',
            children: [
                { name: 'Flight Reports', type: 'Flight Reports' },
                { name: 'Passenger Reports', type: 'Passenger Reports' },
                { name: 'Delay Reports', type: 'Delay Reports' },
                { name: 'Revenue Reports', type: 'Revenue Reports' }
            ]
        }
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
