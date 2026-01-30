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

const createTableQuery = `
CREATE TABLE IF NOT EXISTS aircraft (
    id INT AUTO_INCREMENT PRIMARY KEY,
    registration_number VARCHAR(20) UNIQUE NOT NULL,
    model VARCHAR(50) NOT NULL,
    brand VARCHAR(50) NOT NULL,
    capacity INT NOT NULL,
    type ENUM('Passenger', 'Cargo', 'Private', 'Military') DEFAULT 'Passenger',
    manufacture_year INT,
    status ENUM('Active', 'Maintenance', 'Retired') DEFAULT 'Active',
    last_service_date DATE,
    next_service_due DATE,
    total_flights INT DEFAULT 0,
    maintenance_status VARCHAR(255) DEFAULT 'Good',
    issues TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
`;

const seedDataQuery = `
INSERT IGNORE INTO aircraft (registration_number, model, brand, capacity, type, manufacture_year, status, last_service_date, next_service_due, total_flights, maintenance_status) VALUES
('N101AL', '737 MAX 8', 'Boeing', 189, 'Passenger', 2019, 'Active', '2025-12-01', '2026-06-01', 1240, 'Good'),
('N102AL', 'A320neo', 'Airbus', 180, 'Passenger', 2020, 'Active', '2025-11-15', '2026-05-15', 980, 'Good'),
('N103AL', '777-300ER', 'Boeing', 396, 'Passenger', 2018, 'Maintenance', '2026-01-15', '2026-01-20', 2100, 'Under Inspection'),
('N104AL', 'A350-900', 'Airbus', 325, 'Passenger', 2021, 'Active', '2025-10-10', '2026-04-10', 850, 'Good'),
('N105AL', '747-8F', 'Boeing', 0, 'Cargo', 2017, 'Active', '2025-09-01', '2026-03-01', 3100, 'Good');
`;

async function migrate() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database.');

        await connection.execute(createTableQuery);
        console.log('Aircraft table created or already exists.');

        await connection.execute(seedDataQuery);
        console.log('Seed data inserted.');

        await connection.end();
        console.log('Migration complete.');
    } catch (error) {
        console.error('Migration failed:', error);
    }
}

migrate();
