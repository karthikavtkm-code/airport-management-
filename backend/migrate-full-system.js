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

const tables = [
    // --- GROUND OPERATIONS ---
    `CREATE TABLE IF NOT EXISTS terminals (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        capacity INT,
        status ENUM('Active', 'Maintenance', 'Closed') DEFAULT 'Active'
    )`,
    `CREATE TABLE IF NOT EXISTS gates (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        gate VARCHAR(50),
        flight VARCHAR(50),
        terminal_id INT,
        status ENUM('Open', 'Boarding', 'Closed', 'Maintenance', 'Active', 'Operational') DEFAULT 'Open'
    )`,
    `CREATE TABLE IF NOT EXISTS counters (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        route VARCHAR(100),
        staff VARCHAR(100),
        queue VARCHAR(20) DEFAULT 'Low',
        status ENUM('Open', 'Closed', 'Busy', 'Active', 'Operational') DEFAULT 'Open'
    )`,
    `CREATE TABLE IF NOT EXISTS runways (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        status ENUM('Active', 'Maintenance', 'Occupied', 'Operational') DEFAULT 'Active'
    )`,
    `CREATE TABLE IF NOT EXISTS staff_ground (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        role VARCHAR(100),
        area VARCHAR(100),
        shift VARCHAR(100),
        status ENUM('Active', 'Inactive', 'On Duty', 'On Break', 'Maintenance') DEFAULT 'Active'
    )`,
    `CREATE TABLE IF NOT EXISTS staff_security (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        role VARCHAR(100),
        area VARCHAR(100),
        shift VARCHAR(100),
        checkpoint VARCHAR(100),
        status ENUM('Active', 'Inactive', 'On Duty', 'On Break', 'Maintenance') DEFAULT 'Active'
    )`,
    `CREATE TABLE IF NOT EXISTS staff_baggage (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        role VARCHAR(100),
        area VARCHAR(100),
        shift VARCHAR(100),
        status ENUM('Active', 'Inactive', 'On Duty', 'On Break', 'Maintenance') DEFAULT 'Active'
    )`,
    `CREATE TABLE IF NOT EXISTS staff_maintenance (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        role VARCHAR(100),
        area VARCHAR(100),
        shift VARCHAR(100),
        issue TEXT,
        priority VARCHAR(20),
        technician VARCHAR(100),
        status ENUM('Active', 'Inactive', 'On Duty', 'On Break', 'Maintenance') DEFAULT 'Active'
    )`,

    // --- PASSENGER SERVICES ---
    `CREATE TABLE IF NOT EXISTS passengers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        age INT,
        passport_no VARCHAR(50) UNIQUE,
        email VARCHAR(100),
        phone VARCHAR(20),
        status ENUM('Active', 'Checked In', 'Boarded') DEFAULT 'Active'
    )`,
    `CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        passenger_id INT,
        flight_id INT,
        booking_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        status ENUM('Confirmed', 'Cancelled', 'Pending') DEFAULT 'Confirmed',
        FOREIGN KEY (passenger_id) REFERENCES passengers(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS tickets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        booking_id INT,
        passenger_id INT,
        flight_id INT,
        seat_number VARCHAR(10),
        class ENUM('Economy', 'Business', 'First'),
        price DECIMAL(10,2),
        FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS boarding_passes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ticket_id INT,
        passenger_id INT,
        flight_id INT,
        gate_id INT,
        boarding_time TIME,
        FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS seat_assignments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        flight_id INT,
        seat_number VARCHAR(10),
        passenger_id INT,
        class ENUM('Economy', 'Business', 'First'),
        FOREIGN KEY (passenger_id) REFERENCES passengers(id)
    )`,
    `CREATE TABLE IF NOT EXISTS baggage (
        id INT AUTO_INCREMENT PRIMARY KEY,
        passenger_id INT,
        flight_id INT,
        weight DECIMAL(5,2),
        status ENUM('Checked In', 'Loaded', 'Claimed', 'Lost') DEFAULT 'Checked In',
        FOREIGN KEY (passenger_id) REFERENCES passengers(id)
    )`,
    `CREATE TABLE IF NOT EXISTS checkin_bags (
        id INT AUTO_INCREMENT PRIMARY KEY,
        baggage_id INT,
        counter_id INT,
        checkin_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (baggage_id) REFERENCES baggage(id)
    )`,
    `CREATE TABLE IF NOT EXISTS lost_found (
        id INT AUTO_INCREMENT PRIMARY KEY,
        description TEXT,
        date_found DATE,
        status ENUM('Found', 'Claimed', 'Unclaimed') DEFAULT 'Found',
        baggage_id INT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS lounge_access (
        id INT AUTO_INCREMENT PRIMARY KEY,
        passenger_id INT,
        lounge_name VARCHAR(100),
        access_type ENUM('Business Class', 'Membership', 'Paid'),
        entry_time DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (passenger_id) REFERENCES passengers(id)
    )`,

    // --- SAFETY & SECURITY ---
    `CREATE TABLE IF NOT EXISTS surveillance (
        id INT AUTO_INCREMENT PRIMARY KEY,
        camera_location VARCHAR(100),
        status ENUM('Active', 'Offline', 'Maintenance') DEFAULT 'Active',
        last_check DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS emergency_response (
        id INT AUTO_INCREMENT PRIMARY KEY,
        case_type VARCHAR(100),
        location VARCHAR(100),
        flight_id INT NULL,
        status ENUM('Open', 'Resolved', 'Critical') DEFAULT 'Open',
        team_assigned VARCHAR(100)
    )`
];

const seedQueries = [
    // Terminals
    "INSERT IGNORE INTO terminals (name, capacity) VALUES ('Terminal 1', 5000), ('Terminal 2', 3000)",
    // Gates
    "INSERT IGNORE INTO gates (name, gate, status) VALUES ('Gate A1', 'A1', 'Open'), ('Gate A2', 'A2', 'Boarding'), ('Gate B1', 'B1', 'Open'), ('Gate C1', 'C1', 'Maintenance')",
    // Staff
    "INSERT IGNORE INTO staff_ground (name, role, area, shift) VALUES ('John Ground', 'Ramp Manager', 'Terminal 1', 'Morning')",
    "INSERT IGNORE INTO staff_security (name, role, area, shift, checkpoint) VALUES ('Officer Smith', 'Security Lead', 'Main Gate', 'Night', 'CP-1')",
    // Passengers
    "INSERT IGNORE INTO passengers (name, passport_no, status) VALUES ('Alice P.', 'A1234567', 'Confirmed')",
    // Bookings
    "INSERT IGNORE INTO bookings (passenger_id, flight_id, status) VALUES (1, 1, 'Confirmed')"
];

async function migrate() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected.');

        for (const query of tables) {
            await connection.query(query);
        }
        console.log('Tables created.');

        for (const query of seedQueries) {
            try { await connection.query(query); } catch (e) { }
        }
        console.log('Seeded basics.');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        if (connection) await connection.end();
    }
}

migrate();
