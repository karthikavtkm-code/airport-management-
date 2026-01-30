const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'airport_db_5'
};

const createPilotsTable = `
CREATE TABLE IF NOT EXISTS pilots (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT,
    license_no VARCHAR(50) UNIQUE NOT NULL,
    experience_years INT DEFAULT 0,
    qualification VARCHAR(100),
    assigned_flight_id INT,
    status ENUM('On Duty', 'Off Duty', 'In Training', 'Standby') DEFAULT 'Off Duty',
    avatar_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
`;

const createCrewTable = `
CREATE TABLE IF NOT EXISTS cabin_crew (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role ENUM('Senior', 'Junior', 'Attendant') DEFAULT 'Attendant',
    experience_years INT DEFAULT 0,
    assigned_flight_id INT,
    status ENUM('On Duty', 'Off Duty', 'On Leave', 'Standby') DEFAULT 'Off Duty',
    avatar_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
`;

const alterFlightsTable = `
ALTER TABLE flights ADD COLUMN IF NOT EXISTS delay_reason VARCHAR(255) DEFAULT NULL;
`;

const seedPilots = `
INSERT IGNORE INTO pilots (name, age, license_no, experience_years, qualification, status, assigned_flight_id) VALUES 
('Capt. John Doe', 45, 'ATPL-1001', 20, 'A380, B777', 'On Duty', 1),
('Jane Smith', 38, 'ATPL-1002', 12, 'A320', 'Off Duty', NULL),
('Mike Johnson', 30, 'CPL-2001', 5, 'B737', 'In Training', NULL),
('Sarah Connor', 42, 'ATPL-1003', 15, 'A350', 'On Duty', 2);
`;

const seedCrew = `
INSERT IGNORE INTO cabin_crew (name, role, experience_years, status) VALUES 
('Emily Davis', 'Senior', 8, 'On Duty'),
('Michael Brown', 'Attendant', 3, 'Off Duty'),
('Jessica Wilson', 'Junior', 5, 'On Leave'),
('David Miller', 'Attendant', 2, 'On Duty');
`;

async function migrate() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database.');

        await connection.execute(createPilotsTable);
        console.log('Pilots table created/verified.');

        await connection.execute(createCrewTable);
        console.log('Cabin Crew table created/verified.');

        // For ALTER, we need to handle potential errors if it exists (though "IF NOT EXISTS" syntax for ADD COLUMN is supported in newer MySQL/MariaDB, safe to try consistent check)
        try {
            await connection.execute(alterFlightsTable);
            console.log('Flights table altered (delay_reason added).');
        } catch (e) {
            console.log('Note: Flights table alter might have failed or column exists. Error:', e.message);
        }

        await connection.execute(seedPilots);
        await connection.execute(seedCrew);
        console.log('Seed data inserted.');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        if (connection) await connection.end();
    }
}

migrate();
