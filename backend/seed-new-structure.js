const db = require('./config/db');
require('dotenv').config();

const hierarchyRules = {
    'Airport': ['Administration', 'Operations', 'Ground Operations', 'Passenger Services', 'Safety & Security', 'Reports & Monitoring'],

    // Administration
    'Administration': ['User', 'Role', 'Permissions'],

    // Operations
    'Operations': ['Flight', 'Flight Route'],
    'Flight': ['Flight Schedule', 'Aircraft', 'Pilot', 'Cabin Crew', 'Flight Status'],
    'Aircraft': ['Seat', 'Cabin Class'],
    'Flight Route': ['Origin', 'Destination', 'Stop'],

    // Ground Operations
    'Ground Operations': ['Ground Staff', 'Terminal', 'Runway'],
    'Ground Staff': ['Security Unit', 'Baggage Handler', 'Maintenance Crew'],
    'Terminal': ['Gate', 'Check-in Counter'],

    // Passenger Services
    'Passenger Services': ['Passenger', 'Baggage', 'Lounge'],
    'Passenger': ['Booking', 'Ticket', 'Boarding Pass', 'Seat Assignment'],
    'Baggage': ['Check-in Bag', 'Lost & Found'],

    // Safety & Security
    'Safety & Security': ['Security Staff', 'Surveillance', 'Emergency Response'],

    // Reports
    'Reports & Monitoring': ['Flight Report', 'Passenger Report', 'Delay Report', 'Revenue Report']
};

async function seed() {
    console.log('Starting seed process...');
    const connection = await db.getConnection(); // Use a single connection for transactions

    try {
        await connection.beginTransaction();

        // 1. Clear existing nodes
        console.log('Clearing existing nodes...');
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('TRUNCATE TABLE airport_nodes');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        // 2. Create Root Node
        console.log('Creating root node...');
        const [rootRes] = await connection.query(
            'INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)',
            ['International Airport Hub', 'Airport', null, 'Active']
        );
        const rootId = rootRes.insertId;

        // 3. Recursive function to create children
        async function createChildren(parentId, parentType) {
            const childrenTypes = hierarchyRules[parentType] || [];

            for (const type of childrenTypes) {
                // Create the node
                const [res] = await connection.query(
                    'INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)',
                    [type, type, parentId, 'Active']
                );
                const newId = res.insertId;

                // Recursively create grandchildren
                await createChildren(newId, type);
            }
        }

        // 4. Build the tree
        await createChildren(rootId, 'Airport');

        await connection.commit();
        console.log('Seeding completed successfully!');
        process.exit(0);

    } catch (error) {
        await connection.rollback();
        console.error('Seeding failed:', error);
        process.exit(1);
    } finally {
        connection.release();
    }
}

seed();
