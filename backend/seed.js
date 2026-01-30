const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seed() {
    let connection;
    try {
        console.log('Connecting to MySQL...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            port: process.env.DB_PORT || 3306,
            multipleStatements: true
        });

        console.log('Creating database if not exists...');
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
        await connection.query(`USE ${process.env.DB_NAME}`);

        // Setup tables (extracted from schema.sql for reliability in JS)
        console.log('Setting up tables...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('admin', 'sub_level') NOT NULL,
                assigned_node_id INT DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS airport_nodes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                node_type ENUM(
                    'Airport', 'Terminal', 'Concourse', 'Check-in Area', 'Security Zone', 
                    'Lounge Area', 'Gate', 'Flight', 'Passenger Group', 'Airport Operations', 
                    'Flight Operations', 'Ground Handling', 'Maintenance', 'Security Operations', 
                    'Passenger Services', 'Information Desk', 'Lost & Found', 'Transport Services', 
                    'Special Assistance', 'Baggage Claim', 'Duty Free', 'Customs', 'Immigration', 'VIP Lounge'
                ) NOT NULL,
                parent_id INT DEFAULT NULL,
                status ENUM('Active', 'Delayed', 'Scheduled', 'Boarding', 'Arrived', 'Maintenance') DEFAULT 'Active',
                passenger_count INT DEFAULT 0,
                departure_time DATETIME DEFAULT NULL,
                gate_utilization INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (parent_id) REFERENCES airport_nodes(id) ON DELETE CASCADE
            );
        `);

        console.log('Seeding admin user...');
        const adminHash = await bcrypt.hash('admin123', 10);
        await connection.query(`
            INSERT INTO users (username, password, role) 
            VALUES ('admin', ?, 'admin')
            ON DUPLICATE KEY UPDATE password = VALUES(password)
        `, [adminHash]);

        console.log('Seeding initial nodes...');
        // We use INSERT IGNORE or check existence to avoid duplicates
        const [nodes] = await connection.query('SELECT id FROM airport_nodes LIMIT 1');
        if (nodes.length === 0) {
            console.log('Database empty, populating initial hierarchy...');
            await connection.query(`
                INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Main Airport', 'Airport', NULL);
                INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Airport Operations', 'Airport Operations', NULL);
                INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Passenger Services', 'Passenger Services', NULL);
            `);

            const [rootNodes] = await connection.query('SELECT id, name FROM airport_nodes WHERE parent_id IS NULL');
            const airport = rootNodes.find(n => n.name === 'Main Airport');
            const ops = rootNodes.find(n => n.name === 'Airport Operations');
            const serv = rootNodes.find(n => n.name === 'Passenger Services');

            if (airport) {
                await connection.query('INSERT INTO airport_nodes (name, node_type, parent_id) VALUES (?, ?, ?)', ['Terminal 1', 'Terminal', airport.id]);
                const [terminal] = await connection.query('SELECT id FROM airport_nodes WHERE name = "Terminal 1"');

                // Seed manager user linked to Terminal 1
                const managerHash = await bcrypt.hash('sub123', 10);
                await connection.query(`
                    INSERT INTO users (username, password, role, assigned_node_id) 
                    VALUES ('manager', ?, 'sub_level', ?)
                    ON DUPLICATE KEY UPDATE password = VALUES(password), assigned_node_id = VALUES(assigned_node_id)
                `, [managerHash, terminal[0].id]);
            }

            if (ops) {
                await connection.query(`
                    INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Flight Operations', 'Flight Operations', ${ops.id});
                    INSERT INTO airport_nodes (name, node_type, parent_id) VALUES ('Ground Handling', 'Ground Handling', ${ops.id});
                `);
            }
        } else {
            // Just update manager password even if nodes already exist
            const managerHash = await bcrypt.hash('sub123', 10);
            const [terminal] = await connection.query('SELECT id FROM airport_nodes WHERE node_type = "Terminal" LIMIT 1');
            if (terminal.length > 0) {
                await connection.query(`
                    INSERT INTO users (username, password, role, assigned_node_id) 
                    VALUES ('manager', ?, 'sub_level', ?)
                    ON DUPLICATE KEY UPDATE password = VALUES(password)
                `, [managerHash, terminal[0].id]);
            }
        }

        console.log('Seeding completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

seed();
