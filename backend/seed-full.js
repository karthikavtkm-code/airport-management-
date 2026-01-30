const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seedFull() {
    let connection;
    try {
        console.log(`🚀 Starting full airport hierarchy seeding for ${process.env.DB_NAME}...`);
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            port: parseInt(process.env.DB_PORT) || 3306,
        });

        console.log('🔨 Ensuring database exists...');
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
        await connection.query(`USE ${process.env.DB_NAME}`);

        console.log('🔨 Creating tables...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('admin', 'sub_level') NOT NULL,
                assigned_node_id INT DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS airport_nodes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                node_type VARCHAR(50) NOT NULL,
                parent_id INT DEFAULT NULL,
                status ENUM('Active', 'Delayed', 'Scheduled', 'Boarding', 'Arrived', 'Maintenance') DEFAULT 'Active',
                passenger_count INT DEFAULT 0,
                departure_time DATETIME DEFAULT NULL,
                gate_utilization INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (parent_id) REFERENCES airport_nodes(id) ON DELETE CASCADE
            )
        `);

        // Clear existing data
        console.log('🧹 Clearing existing data...');
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('TRUNCATE TABLE airport_nodes');
        await connection.query('TRUNCATE TABLE users');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        // Seed admin user
        console.log('👤 Creating admin user...');
        const adminHash = await bcrypt.hash('admin123', 10);
        await connection.query(
            'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
            ['admin', adminHash, 'admin']
        );

        // Root: Main Airport
        console.log('🏢 Creating International Airport Hub...');
        const [airportResult] = await connection.query(
            'INSERT INTO airport_nodes (name, node_type, parent_id) VALUES (?, ?, ?)',
            ['International Airport Hub', 'Airport', null]
        );
        const airportId = airportResult.insertId;

        // Terminal Branch
        console.log('✈️  Creating Terminals...');
        const terminals = ['Terminal 1', 'Terminal 2'];
        for (const tName of terminals) {
            const [tResult] = await connection.query(
                'INSERT INTO airport_nodes (name, node_type, parent_id) VALUES (?, ?, ?)',
                [tName, 'Terminal', airportId]
            );
            const tId = tResult.insertId;

            // Concourses
            const concourses = tName === 'Terminal 1' ? ['Concourse A', 'Concourse B'] : ['Concourse C'];
            for (const cName of concourses) {
                const [cResult] = await connection.query(
                    'INSERT INTO airport_nodes (name, node_type, parent_id) VALUES (?, ?, ?)',
                    [cName, 'Concourse', tId]
                );
                const cId = cResult.insertId;

                // Gates
                const gateCount = 2;
                for (let i = 1; i <= gateCount; i++) {
                    const gName = `Gate ${cName.split(' ')[1]}${i}`;
                    const [gResult] = await connection.query(
                        'INSERT INTO airport_nodes (name, node_type, parent_id, gate_utilization) VALUES (?, ?, ?, ?)',
                        [gName, 'Gate', cId, Math.floor(Math.random() * 40) + 60]
                    );
                    const gId = gResult.insertId;

                    // Flights
                    const [fResult] = await connection.query(
                        'INSERT INTO airport_nodes (name, node_type, parent_id, status, departure_time, passenger_count) VALUES (?, ?, ?, ?, ?, ?)',
                        [`Flight ${tName[tName.length - 1]}${cName[cName.length - 1]}${i}0${i}`, 'Flight', gId, 'Scheduled', new Date(Date.now() + 3600000 * i), 150]
                    );
                    const fId = fResult.insertId;

                    // Passenger Groups
                    await connection.query(
                        'INSERT INTO airport_nodes (name, node_type, parent_id, passenger_count) VALUES (?, ?, ?, ?)',
                        ['Economy', 'Passenger Group', fId, 120]
                    );
                    await connection.query(
                        'INSERT INTO airport_nodes (name, node_type, parent_id, passenger_count) VALUES (?, ?, ?, ?)',
                        ['First Class', 'Passenger Group', fId, 30]
                    );
                }
            }
        }

        // Operations Branch
        console.log('⚙️  Creating Airport Operations...');
        const [opsResult] = await connection.query(
            'INSERT INTO airport_nodes (name, node_type, parent_id) VALUES (?, ?, ?)',
            ['Airport Operations Center', 'Airport Operations', null]
        );
        const opsId = opsResult.insertId;

        const opsSub = [
            { name: 'Flight Operations', type: 'Flight Operations', children: ['Arrival Management', 'Departure Management'] },
            { name: 'Ground Handling', type: 'Ground Handling', children: ['Baggage Handling', 'Aircraft Parking'] },
            { name: 'Maintenance', type: 'Maintenance', children: ['Runway Maintenance', 'Equipment Maintenance'] },
            { name: 'Security Operations', type: 'Security Operations', children: ['CCTV Monitoring', 'Emergency Response'] }
        ];

        for (const op of opsSub) {
            const [opRes] = await connection.query(
                'INSERT INTO airport_nodes (name, node_type, parent_id) VALUES (?, ?, ?)',
                [op.name, op.type, opsId]
            );
            for (const child of op.children) {
                await connection.query(
                    'INSERT INTO airport_nodes (name, node_type, parent_id) VALUES (?, ?, ?)',
                    [child, child, opRes.insertId]
                );
            }
        }

        // Passenger Services Branch
        console.log('🎫 Creating Passenger Services...');
        const [servResult] = await connection.query(
            'INSERT INTO airport_nodes (name, node_type, parent_id) VALUES (?, ?, ?)',
            ['Passenger Services Division', 'Passenger Services', null]
        );
        const servId = servResult.insertId;

        const servSub = [
            { name: 'Information Desk', type: 'Information Desk' },
            { name: 'Lost & Found', type: 'Lost & Found' },
            { name: 'Transport Services', type: 'Transport Services', children: ['Taxi', 'Shuttle Bus'] },
            { name: 'Special Assistance', type: 'Special Assistance', children: ['Wheelchair Service', 'Medical Support'] }
        ];

        for (const s of servSub) {
            const [sRes] = await connection.query(
                'INSERT INTO airport_nodes (name, node_type, parent_id) VALUES (?, ?, ?)',
                [s.name, s.type, servId]
            );
            if (s.children) {
                for (const child of s.children) {
                    await connection.query(
                        'INSERT INTO airport_nodes (name, node_type, parent_id) VALUES (?, ?, ?)',
                        [child, child, sRes.insertId]
                    );
                }
            }
        }

        console.log('✅ Full airport hierarchy seeded successfully!');
        const [totalCount] = await connection.query('SELECT COUNT(*) as count FROM airport_nodes');
        console.log(`📊 Summary: ${totalCount[0].count} nodes created.`);
        console.log('👤 Admin credentials: admin / admin123');

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        if (connection) await connection.end();
        process.exit(1);
    }
}

seedFull();
