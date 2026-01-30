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

const migration = `
CREATE TABLE IF NOT EXISTS transport_services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50),
    status ENUM('Available', 'Limited', 'Unavailable') DEFAULT 'Available',
    availability VARCHAR(100),
    eta VARCHAR(50),
    price_range VARCHAR(50),
    pickup_zone VARCHAR(100),
    terminal VARCHAR(100),
    description TEXT,
    features TEXT,
    contact VARCHAR(100),
    operating_hours VARCHAR(100),
    color VARCHAR(20),
    recommended BOOLEAN DEFAULT FALSE
)`;

const seed = [
    "INSERT IGNORE INTO transport_services (name, type, status, availability, eta, price_range, pickup_zone, terminal, description, features, contact, operating_hours, color, recommended) VALUES ('Airport Shuttle', 'Bus', 'Available', 'Every 15 mins', '8 mins', 'Free', 'Zone A - Ground Level', 'All Terminals', 'Complimentary shuttle service to nearby hotels and metro stations', 'Free WiFi, Wheelchair Accessible, Luggage Space', '+1-800-SHUTTLE', '24/7', '#3b82f6', 1)",
    "INSERT IGNORE INTO transport_services (name, type, status, availability, eta, price_range, pickup_zone, terminal, description, features, contact, operating_hours, color, recommended) VALUES ('Licensed Taxi', 'Car', 'Available', 'Queue: 12 vehicles', '3 mins', '$25 - $45', 'Zone B - Arrivals Exit', 'Terminal 1', 'Official airport taxi service with fixed rates to city destinations', 'Metered Fare, Card Payment, Receipt Provided', 'Taxi Stand Direct', '24/7', '#eab308', 0)"
];

async function run() {
    const connection = await mysql.createConnection(dbConfig);
    try {
        await connection.query(migration);
        console.log('Table transport_services created.');
        for (const s of seed) {
            await connection.query(s);
        }
        console.log('Seeded transport_services.');
    } catch (e) {
        console.error(e);
    } finally {
        await connection.end();
    }
}

run();
