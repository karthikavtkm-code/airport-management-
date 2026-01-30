const db = require('./config/db');
require('dotenv').config();

const hierarchyRules = {
    'Airport': ['User', 'Pilot', 'Ground Staff', 'Passenger', 'Flight Route'],
    'Flight Route': ['Stop']
};

async function seed() {
    console.log('Starting simplified seed process...');
    const connection = await db.getConnection();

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

        // 3. Create First Level Children
        const firstLevel = hierarchyRules['Airport'];
        for (const type of firstLevel) {
            const [res] = await connection.query(
                'INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)',
                [type, type, rootId, 'Active']
            );
            const childId = res.insertId;

            // 4. Create Second Level Children (only for Flight Route in this case)
            if (hierarchyRules[type]) {
                const secondLevel = hierarchyRules[type];
                for (const subType of secondLevel) {
                    await connection.query(
                        'INSERT INTO airport_nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)',
                        [subType, subType, childId, 'Active']
                    );
                }
            }
        }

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
