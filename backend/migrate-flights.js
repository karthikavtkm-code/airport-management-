const mysql = require('mysql2/promise');
require('dotenv').config();

async function createFlightsTable() {
    let connection;

    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'airport_db_5'
        });

        console.log('✅ Connected to database');

        // Create flights table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS flights (
                id INT AUTO_INCREMENT PRIMARY KEY,
                flight_no VARCHAR(20) NOT NULL UNIQUE,
                aircraft VARCHAR(100) NOT NULL,
                pilot VARCHAR(100) NOT NULL,
                route VARCHAR(200) NOT NULL,
                departure_time DATETIME NOT NULL,
                arrival_time DATETIME NOT NULL,
                status ENUM('Scheduled', 'On Time', 'Boarding', 'In Flight', 'Delayed', 'Cancelled', 'Arrived') DEFAULT 'Scheduled',
                gate VARCHAR(10),
                crew_count INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_flight_no (flight_no),
                INDEX idx_status (status),
                INDEX idx_departure (departure_time)
            )
        `);
        console.log('✅ Flights table created');

        // Seed some sample flights
        await connection.query(`
            INSERT IGNORE INTO flights 
            (flight_no, aircraft, pilot, route, departure_time, arrival_time, status, gate, crew_count) 
            VALUES
            ('BA-249', 'Boeing 787', 'Capt. John Doe', 'LHR → JFK', '2026-01-20 10:30:00', '2026-01-20 18:45:00', 'In Flight', 'B12', 8),
            ('LH-112', 'Airbus A350', 'Sarah Miller', 'BER → HND', '2026-01-20 14:00:00', '2026-01-21 08:20:00', 'Boarding', 'A5', 10),
            ('AF-445', 'Boeing 777', 'Mike Ross', 'CDG → LAX', '2026-01-20 16:15:00', '2026-01-20 19:30:00', 'Delayed', 'C8', 9),
            ('EK-201', 'Airbus A380', 'Emma Wilson', 'DXB → SYD', '2026-01-20 22:00:00', '2026-01-21 14:00:00', 'Scheduled', 'D15', 12),
            ('QR-888', 'Boeing 787', 'David Kim', 'DOH → MEL', '2026-01-20 08:00:00', '2026-01-21 02:30:00', 'On Time', 'E3', 8),
            ('SQ-321', 'Airbus A350', 'Lisa Chen', 'SIN → SFO', '2026-01-20 11:45:00', '2026-01-20 09:15:00', 'In Flight', 'F7', 11),
            ('NH-009', 'Boeing 777', 'Tom Anderson', 'NRT → ORD', '2026-01-20 15:30:00', '2026-01-20 13:45:00', 'Cancelled', NULL, 0),
            ('CX-840', 'Airbus A330', 'Rachel Green', 'HKG → AKL', '2026-01-20 19:00:00', '2026-01-21 09:30:00', 'Scheduled', 'G2', 7),
            ('AA-100', 'Boeing 737', 'Robert Brown', 'JFK → MIA', '2026-01-20 09:00:00', '2026-01-20 12:30:00', 'Arrived', 'A1', 6),
            ('UA-456', 'Boeing 777', 'Jennifer White', 'SFO → NRT', '2026-01-20 13:00:00', '2026-01-21 16:30:00', 'On Time', 'B8', 10),
            ('DL-789', 'Airbus A320', 'Michael Green', 'ATL → LAX', '2026-01-20 07:30:00', '2026-01-20 09:45:00', 'Boarding', 'C3', 5),
            ('KL-202', 'Boeing 787', 'Sophie Turner', 'AMS → BKK', '2026-01-20 20:00:00', '2026-01-21 12:00:00', 'Scheduled', 'D9', 9)
        `);
        console.log('✅ Sample flights seeded');

        console.log('\n🎉 Migration completed successfully!');
        console.log('📊 Summary:');
        const [flightCount] = await connection.query('SELECT COUNT(*) as count FROM flights');
        console.log(`   - Flights: ${flightCount[0].count}`);

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        throw error;
    } finally {
        if (connection) {
            await connection.end();
            console.log('\n✅ Database connection closed');
        }
    }
}

createFlightsTable()
    .then(() => {
        console.log('✨ All done!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('💥 Fatal error:', error);
        process.exit(1);
    });
