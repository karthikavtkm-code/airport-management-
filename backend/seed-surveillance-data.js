const mysql = require('mysql2/promise');
require('dotenv').config();

const cameras = [
    { camera_location: 'Terminal 1 - Main Entrance (CAM-01)', status: 'Active', last_check: '2026-01-25' },
    { camera_location: 'Terminal 1 - Baggage Claim (CAM-02)', status: 'Active', last_check: '2026-01-26' },
    { camera_location: 'Gate B12 - Departure Lounge (CAM-03)', status: 'Active', last_check: '2026-01-27' },
    { camera_location: 'Runway 09R - Approach (CAM-04)', status: 'Active', last_check: '2026-01-24' },
    { camera_location: 'Hangar 4 - Maintenance Bay (CAM-05)', status: 'Offline', last_check: '2026-01-20' },
    { camera_location: 'Terminal 1 - Security Portal 4 (CAM-06)', status: 'Active', last_check: '2026-01-27' },
    { camera_location: 'Gate B - Duty Free Area (CAM-07)', status: 'Active', last_check: '2026-01-27' },
    { camera_location: 'Baggage Sorting Hub - SECTOR 2 (CAM-08)', status: 'Active', last_check: '2026-01-26' }
];

const emergencies = [
    { case_type: 'Unattended Baggage', location: 'Terminal 1 - Near Cafe', status: 'Open', team_assigned: 'Security Team Alpha' },
    { case_type: 'Suspicious Individual', location: 'Gate B12', status: 'Critical', team_assigned: 'QRT-1' },
    { case_type: 'Medical Alert', location: 'Passport Control', status: 'Open', team_assigned: 'Medical-A' }
];

async function seed() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });

        console.log('Seeding surveillance...');
        await connection.query('DELETE FROM surveillance');
        for (const cam of cameras) {
            await connection.query('INSERT INTO surveillance (camera_location, status, last_check) VALUES (?, ?, ?)',
                [cam.camera_location, cam.status, cam.last_check]);
        }

        console.log('Seeding emergency alerts...');
        // await connection.query('DELETE FROM emergency_response'); // Keep old ones if any? No, let's clean for demo
        for (const em of emergencies) {
            await connection.query('INSERT INTO emergency_response (case_type, location, status, team_assigned) VALUES (?, ?, ?, ?)',
                [em.case_type, em.location, em.status, em.team_assigned]);
        }

        console.log('✅ Seeded successfully!');
        process.exit(0);
    } catch (e) {
        console.error('Seed failed:', e);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

seed();
