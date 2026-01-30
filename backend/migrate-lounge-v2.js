const db = require('./config/db');

async function migrate() {
    console.log('🚀 Starting Lounge System Migration...');

    try {
        // 1. Create/Recreate lounge table
        console.log('Recreating lounge table...');
        // Drop reservations if they depend on lounge
        try {
            await db.query(`DROP TABLE IF EXISTS lounge_reservations`);
        } catch (e) { }

        // We might already have lounge table from previous migrations, let's just modify it if possible or drop and recreate
        // Since we want a fresh start with the requested fields, drop and recreate is safest for this task
        await db.query(`DROP TABLE IF EXISTS lounge`);

        await db.query(`
            CREATE TABLE lounge (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                terminal VARCHAR(50) NOT NULL,
                gates VARCHAR(100),
                capacity INT DEFAULT 50,
                current_occupancy INT DEFAULT 0,
                price DECIMAL(10, 2),
                status ENUM('Open', 'Closed', 'Maintenance') DEFAULT 'Open',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ Lounge table created');

        // 2. Create lounge_reservations table
        console.log('Creating lounge_reservations table...');
        await db.query(`
            CREATE TABLE lounge_reservations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                lounge_id INT NOT NULL,
                user_id INT,
                booking_reference VARCHAR(50) UNIQUE NOT NULL,
                booking_date DATE NOT NULL,
                booking_time TIME NOT NULL,
                passengers INT DEFAULT 1,
                status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'confirmed',
                total_amount DECIMAL(10, 2),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (lounge_id) REFERENCES lounge(id) ON DELETE CASCADE
            )
        `);
        console.log('✅ lounge_reservations table created');

        // 3. Seed default lounge data
        console.log('Seeding lounge data...');
        await db.query(`
            INSERT INTO lounge (name, terminal, gates, capacity, current_occupancy, price, status)
            VALUES 
            ('Business Lounge', 'Terminal 1', 'Gate A1-A10', 100, 15, 35.00, 'Open'),
            ('Premium Lounge', 'Terminal 2', 'Gate B1-B20', 80, 28, 55.00, 'Open'),
            ('Luxury Elite Lounge', 'Terminal 3', 'Gate C1-C30', 50, 10, 95.00, 'Open')
        `);
        console.log('✅ Lounge data seeded');

        console.log('\n🎉 Lounge System Migration Completed Successfully!');
    } catch (error) {
        console.error('❌ Migration failed:', error);
    } finally {
        process.exit();
    }
}

migrate();
