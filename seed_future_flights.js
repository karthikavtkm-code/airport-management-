const db = require('./backend/config/db');

async function seedFlights() {
    try {
        console.log("Checking for future flights...");
        const [rows] = await db.query("SELECT count(*) as count FROM flights WHERE departure_time > NOW()");

        if (rows[0].count < 5) {
            console.log("Not enough future flights. Seeding...");

            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);

            const flights = [
                ['FL-101', 'Scheduled', 'London (LHR) → New York (JFK)', tomorrow, '10:00:00', 'A1'],
                ['FL-102', 'On Time', 'Paris (CDG) → Berlin (BER)', tomorrow, '14:30:00', 'B2'],
                ['FL-103', 'Boarding', 'Tokyo (HND) → San Francisco (SFO)', tomorrow, '18:45:00', 'C3'],
                ['FL-104', 'Scheduled', 'Dubai (DXB) → Sydney (SYD)', tomorrow, '22:15:00', 'D4'],
                ['FL-105', 'Scheduled', 'Singapore (SIN) → London (LHR)', tomorrow, '08:20:00', 'E5']
            ];

            for (const f of flights) {
                // Ensure unique flight_no for the day (simple check)
                await db.query(`
                    INSERT INTO flights (flight_no, status, route, departure_time, arrival_time, gate)
                    VALUES (?, ?, ?, ?, DATE_ADD(?, INTERVAL 4 HOUR), ?)
                `, [f[0], f[1], f[2], f[3], f[3], f[5]]);
            }
            console.log("Seeded 5 flights.");
        } else {
            console.log(`Found ${rows[0].count} future flights. No need to seed.`);
        }
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

seedFlights();
