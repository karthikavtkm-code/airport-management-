const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
};

async function seed() {
    const connection = await mysql.createConnection(dbConfig);
    console.log('Connected to database.');

    try {
        // Clear existing nodes
        await connection.execute('SET FOREIGN_KEY_CHECKS = 0');
        await connection.execute('TRUNCATE TABLE nodes');
        await connection.execute('SET FOREIGN_KEY_CHECKS = 1');
        console.log('Cleared existing nodes.');

        // 1. Root
        const [airportResult] = await connection.execute(
            'INSERT INTO nodes (name, node_type, status) VALUES (?, ?, ?)',
            ['International Hub', 'Airport', 'Active']
        );
        const airportId = airportResult.insertId;

        const hierarchy = {
            'Administration': {
                'Users': {},
                'Roles': {},
                'Permissions': {}
            },
            'Operations': {
                'Flights': {
                    'Flight Schedule': {},
                    'Aircraft': {},
                    'Pilots': {},
                    'Cabin Crew': {},
                    'Flight Status': {}
                },
                'Flight Routes': {
                    'Origin': {},
                    'Destination': {},
                    'Stops (Layover)': {}
                }
            },
            'Ground Operations': {
                'Ground Staff': {
                    'Security Personnel': {},
                    'Baggage Handling Personnel': {},
                    'Maintenance Personnel': {}
                },
                'Terminal': {
                    'Gates': {},
                    'Check-in Counters': {}
                },
                'Runway': {}
            },
            'Passenger Services': {
                'Passengers': {
                    'Booking': {},
                    'Tickets': {},
                    'Boarding Pass': {},
                    'Seat Assignment': {}
                },
                'Baggage': {
                    'Check-in Bag': {},
                    'Lost & Found': {}
                },
                'Lounge': {}
            },
            'Safety & Security': {
                'Security Staff': {},
                'Surveillance': {},
                'Emergency Response': {}
            },
            'Reports & Monitoring': {
                'Flight Reports': {},
                'Passenger Reports': {},
                'Delay Reports': {},
                'Revenue Reports': {}
            }
        };

        async function insertNodes(data, parentId) {
            for (const [name, children] of Object.entries(data)) {
                const [result] = await connection.execute(
                    'INSERT INTO nodes (name, node_type, parent_id, status) VALUES (?, ?, ?, ?)',
                    [name, name, parentId, 'Active']
                );
                const newId = result.insertId;
                if (Object.keys(children).length > 0) {
                    await insertNodes(children, newId);
                }
            }
        }

        await insertNodes(hierarchy, airportId);
        console.log('Seed completed successfully.');

    } catch (err) {
        console.error('Seed failed:', err);
    } finally {
        await connection.end();
    }
}

seed();
