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

const createLocationsTable = `
CREATE TABLE IF NOT EXISTS locations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    city VARCHAR(100) NOT NULL,
    airport_name VARCHAR(200) NOT NULL,
    airport_code VARCHAR(10) UNIQUE NOT NULL,
    country VARCHAR(100) NOT NULL,
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
`;

const createRoutesTable = `
CREATE TABLE IF NOT EXISTS routes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    route_name VARCHAR(100) NOT NULL UNIQUE,
    origin_id INT NOT NULL,
    destination_id INT NOT NULL,
    distance VARCHAR(50),
    duration VARCHAR(50),
    status ENUM('Active', 'Inactive') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (origin_id) REFERENCES locations(id),
    FOREIGN KEY (destination_id) REFERENCES locations(id)
);
`;

const createStopsTable = `
CREATE TABLE IF NOT EXISTS route_stops (
    id INT AUTO_INCREMENT PRIMARY KEY,
    route_id INT NOT NULL,
    location_id INT NOT NULL,
    arrival_time TIME,
    departure_time TIME,
    duration VARCHAR(50),
    status ENUM('Scheduled', 'Active', 'Inactive') DEFAULT 'Scheduled',
    ordering INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
    FOREIGN KEY (location_id) REFERENCES locations(id)
);
`;

const seedLocations = `
INSERT IGNORE INTO locations (city, airport_name, airport_code, country, status) VALUES
('London', 'Heathrow Airport', 'LHR', 'United Kingdom', 'Active'),
('New York', 'John F. Kennedy International Airport', 'JFK', 'USA', 'Active'),
('Dubai', 'Dubai International Airport', 'DXB', 'UAE', 'Active'),
('Singapore', 'Changi Airport', 'SIN', 'Singapore', 'Active'),
('Paris', 'Charles de Gaulle Airport', 'CDG', 'France', 'Active'),
('Tokyo', 'Haneda Airport', 'HND', 'Japan', 'Active'),
('Sydney', 'Kingsford Smith Airport', 'SYD', 'Australia', 'Active'),
('Berlin', 'Berlin Brandenburg Airport', 'BER', 'Germany', 'Active');
`;

const seedRoutes = `
INSERT IGNORE INTO routes (route_name, origin_id, destination_id, distance, duration, status) VALUES
('LHR-JFK', 1, 2, '5540 km', '7h 30m', 'Active'),
('DXB-LHR', 3, 1, '5470 km', '7h 15m', 'Active'),
('SIN-HND', 4, 6, '5300 km', '6h 45m', 'Active');
`;

const seedStops = `
INSERT IGNORE INTO route_stops (route_id, location_id, arrival_time, departure_time, duration, status, ordering) VALUES
(1, 5, '12:00:00', '13:30:00', '1h 30m', 'Active', 1);
`;

async function migrate() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database.');

        await connection.execute(createLocationsTable);
        console.log('Locations table created.');

        await connection.execute(createRoutesTable);
        console.log('Routes table created.');

        await connection.execute(createStopsTable);
        console.log('Stops table created.');

        await connection.execute(seedLocations);
        await connection.execute(seedRoutes);
        await connection.execute(seedStops);
        console.log('Seed data inserted.');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        if (connection) await connection.end();
    }
}

migrate();
