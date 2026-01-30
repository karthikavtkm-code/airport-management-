const db = require('./config/db');

const hierarchy = {
    name: 'Airport / International Hub',
    type: 'Airport',
    children: [
        { name: 'Dashboard', type: 'Dashboard', children: [] },
        {
            name: 'Administration',
            type: 'Administration',
            children: [
                { name: 'Users', type: 'Users', children: [] },
                { name: 'Roles', type: 'Roles', children: [] },
                { name: 'Permissions', type: 'Permissions', children: [] }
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
                        { name: 'Flight Schedule', type: 'Flight Schedule', children: [] },
                        { name: 'Flight Status', type: 'Flight Status', children: [] }
                    ]
                },
                { name: 'Aircraft', type: 'Aircraft', children: [] },
                {
                    name: 'Crew',
                    type: 'Crew',
                    children: [
                        { name: 'Pilots', type: 'Pilots', children: [] },
                        { name: 'Cabin Crew', type: 'Cabin Crew', children: [] }
                    ]
                },
                {
                    name: 'Flight Routes',
                    type: 'Flight Routes',
                    children: [
                        { name: 'Origin', type: 'Origin', children: [] },
                        { name: 'Destination', type: 'Destination', children: [] },
                        { name: 'Stops', type: 'Stops', children: [] }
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
                                { name: 'Terminals', type: 'Terminals', children: [] },
                                { name: 'Gates', type: 'Gates', children: [] },
                                { name: 'Runways', type: 'Runways', children: [] }
                            ]
                        },
                        {
                            name: 'Ground Staff',
                            type: 'Ground Staff',
                            children: [
                                { name: 'Security Personnel', type: 'Security Personnel', children: [] },
                                { name: 'Baggage Handling', type: 'Baggage Handling', children: [] },
                                { name: 'Maintenance Personnel', type: 'Maintenance Personnel', children: [] }
                            ]
                        }
                    ]
                }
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
                        { name: 'Booking', type: 'Booking', children: [] },
                        { name: 'Tickets', type: 'Tickets', children: [] },
                        { name: 'Boarding Pass', type: 'Boarding Pass', children: [] },
                        { name: 'Seat Assignment', type: 'Seat Assignment', children: [] }
                    ]
                },
                { name: 'Baggage', type: 'Baggage', children: [] }
            ]
        },
        {
            name: 'Safety & Security',
            type: 'Safety & Security',
            children: [
                { name: 'Security Staff', type: 'Security Staff', children: [] },
                { name: 'Surveillance', type: 'Surveillance', children: [] },
                { name: 'Emergency Response', type: 'Emergency Response', children: [] }
            ]
        },
        {
            name: 'Reports & Monitoring',
            type: 'Reports & Monitoring',
            children: [
                { name: 'Flight Reports', type: 'Flight Reports', children: [] },
                { name: 'Passenger Reports', type: 'Passenger Reports', children: [] },
                { name: 'Delay Reports', type: 'Delay Reports', children: [] },
                { name: 'Revenue Reports', type: 'Revenue Reports', children: [] }
            ]
        }
    ]
};

async function seedSidebar() {
    try {
        console.log('--- Cleaning airport_nodes table ---');
        await db.query('SET FOREIGN_KEY_CHECKS = 0');
        await db.query('TRUNCATE TABLE airport_nodes');
        await db.query('SET FOREIGN_KEY_CHECKS = 1');

        console.log('--- Seeding new hierarchy ---');

        async function insertNode(node, parentId = null) {
            const [result] = await db.query(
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

        console.log('✅ Sidebar hierarchy seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding sidebar:', error);
        process.exit(1);
    }
}

seedSidebar();
