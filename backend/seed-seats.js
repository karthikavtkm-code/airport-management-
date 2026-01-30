const db = require('./config/db');

async function seed() {
    try {
        console.log('🌱 Seeding Seat Assignment Data...');

        // 1. Get a few flights
        const [flights] = await db.query('SELECT id, flight_no FROM flights LIMIT 3');
        if (flights.length === 0) {
            console.log('❌ No flights found. Please seed flights first.');
            process.exit(1);
        }

        // 2. Create some passengers if they don't exist
        const passengerData = [
            { name: 'John Doe', age: 34, passport_no: 'A1234567', email: 'john@example.com' },
            { name: 'Jane Smith', age: 28, passport_no: 'B8765432', email: 'jane@example.com' },
            { name: 'Alice Johnson', age: 45, passport_no: 'C1357924', email: 'alice@example.com' },
            { name: 'Bob Brown', age: 52, passport_no: 'D2468013', email: 'bob@example.com' },
            { name: 'Charlie Davis', age: 19, passport_no: 'E9753108', email: 'charlie@example.com' },
        ];

        for (const p of passengerData) {
            await db.query(
                'INSERT INTO passengers (name, age, passport_no, email, status) VALUES (?, ?, ?, ?, "Active") ON DUPLICATE KEY UPDATE name=name',
                [p.name, p.age, p.passport_no, p.email]
            );
        }

        const [pax] = await db.query('SELECT id FROM passengers LIMIT 5');

        // 3. Create tickets for these passengers on the first flight
        const flightId = flights[0].id;
        for (let i = 0; i < pax.length; i++) {
            const classType = i < 2 ? 'Business' : 'Economy';
            await db.query(
                'INSERT INTO tickets (passenger_id, flight_id, class, price) VALUES (?, ?, ?, ?)',
                [pax[i].id, flightId, classType, 500 + i * 100]
            );
        }

        // 4. Create some existing seat assignments
        await db.query('DELETE FROM seat_assignments WHERE flight_id = ?', [flightId]);

        // Assign first passenger to 1A
        await db.query(
            'INSERT INTO seat_assignments (flight_id, seat_number, passenger_id, class) VALUES (?, "1A", ?, "Business")',
            [flightId, pax[0].id]
        );
        await db.query('UPDATE tickets SET seat_number = "1A" WHERE flight_id = ? AND passenger_id = ?', [flightId, pax[0].id]);

        // Block seat 1B
        await db.query(
            'INSERT INTO seat_assignments (flight_id, seat_number, passenger_id, class) VALUES (?, "1B", NULL, "Business")',
            [flightId]
        );

        console.log(`✅ Seeded ${pax.length} passengers and tickets for flight ${flights[0].flight_no}`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

seed();
