const express = require('express');
const cors = require('cors');
const session = require('express-session');
require('dotenv').config();
const db = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const nodeRoutes = require('./routes/nodeRoutes');
const permissionRoutes = require('./routes/permissionRoutes');
const roleRoutes = require('./routes/roleRoutes');
const flightRoutes = require('./routes/flightRoutes');
const { initializeSamlStrategy, passport: samlPassport } = require('./middleware/samlAuth');
const { initializeGoogleStrategy, passport: googlePassport } = require('./config/googleOAuth');

const app = express();

app.use(cors());
app.use(express.json());

// Request Logger
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Session configuration for SSO (SAML & OAuth)
app.use(session({
    secret: process.env.SESSION_SECRET || process.env.JWT_SECRET || 'airport-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Initialize Passport for SAML and Google OAuth
app.use(samlPassport.initialize());
app.use(samlPassport.session());
app.use(googlePassport.initialize());
app.use(googlePassport.session());

// Initialize authentication strategies
initializeSamlStrategy();
initializeGoogleStrategy();

app.use('/api/auth', authRoutes);
app.use('/api/nodes', nodeRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/aircraft', require('./routes/aircraft'));
app.use('/api/pilots', require('./routes/pilots'));
app.use('/api/cabin-crew', require('./routes/cabinCrew'));
app.use('/api/routes', require('./routes/routesManager'));
app.use('/api/resources', require('./routes/universal'));
app.use('/api/users', require('./routes/users'));
app.use('/api/chatbot', require('./routes/chatbotRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/stream', require('./routes/streamRoutes'));
app.use('/api/seats', require('./routes/seatRoutes'));
app.use('/api/lounge', require('./routes/loungeRoutes'));
app.use('/api/tickets', require('./routes/ticketRoutes'));
app.get('/api/lounges', require('./controllers/loungeController').getAllLounges);





// Global Error Handlers
process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
    console.error(err.name, err.message);
    process.exit(1);
});

process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION! 💥 Shutting down...');
    console.error(err.name, err.message);
    process.exit(1);
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// Initialize Socket.io
const { Server } = require('socket.io');
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
});

// Attach io to the app so it can be accessed in routes/controllers
app.set('io', io);

// Initialize gRPC Digital Signage Gateway
const { setupSignageGateway } = require('./utils/grpcGateway');
setupSignageGateway(io);

// Spawn gRPC Server as a child process
const { spawn } = require('child_process');
const grpcServerProcess = spawn('node', ['grpcServer.js'], {
    cwd: __dirname,
    stdio: 'inherit'
});

grpcServerProcess.on('error', (err) => {
    console.error('Failed to start gRPC Server:', err);
});

io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on('request_flights', async () => {
        try {
            console.log(`[Socket] Flights requested by ${socket.id}`);
            const { getCache, setCache } = require('./utils/redis');
            const cacheKey = 'flights:all';

            let flights = await getCache(cacheKey);
            if (!flights) {
                const [dbFlights] = await db.query(`
                    SELECT f.*, g.status as gate_status 
                    FROM flights f
                    LEFT JOIN gates g ON f.gate = g.gate
                    ORDER BY f.departure_time DESC
                `);
                flights = dbFlights;
                await setCache(cacheKey, flights, 300);
            }

            socket.emit('flights_data', flights);
        } catch (error) {
            console.error('[Socket] Error fetching flights:', error);
            socket.emit('error', { message: 'Failed to fetch flights' });
        }
    });

    socket.on('request_flight_stats', async () => {
        try {
            const [stats] = await db.query(`
                SELECT 
                    COUNT(*) as total,
                    COUNT(CASE WHEN DATE(departure_time) = CURDATE() THEN 1 END) as departures_today,
                    COUNT(CASE WHEN DATE(arrival_time) = CURDATE() THEN 1 END) as arrivals_today,
                    COUNT(CASE WHEN status = 'Delayed' THEN 1 END) as \`delayed\`,
                    COUNT(CASE WHEN status = 'Cancelled' THEN 1 END) as cancelled,
                    COUNT(CASE WHEN status = 'On Time' THEN 1 END) as onTime,
                    COUNT(CASE WHEN status = 'In Flight' THEN 1 END) as inFlight,
                    COUNT(CASE WHEN status = 'Boarding' THEN 1 END) as boarding,
                    IFNULL(AVG(CASE WHEN status = 'Delayed' THEN TIMESTAMPDIFF(MINUTE, departure_time, estimated_departure_time) END), 0) as avg_delay,
                    COUNT(CASE WHEN status = 'Cancelled' OR status = 'Delayed' AND TIMESTAMPDIFF(MINUTE, departure_time, estimated_departure_time) > 60 THEN 1 END) as critical_alerts
                FROM flights
            `);
            socket.emit('flight_stats_data', stats[0]);
        } catch (error) {
            console.error('[Socket] Error fetching stats:', error);
        }
    });

    socket.on('request_resources', async ({ resourceType }) => {
        try {
            const { getCache, setCache } = require('./utils/redis');
            const cacheKey = `resource:${resourceType}:all`;

            let data = await getCache(cacheKey);
            if (!data) {
                let query = '';
                switch (resourceType) {
                    case 'aircraft': query = 'SELECT * FROM aircraft'; break;
                    case 'pilots': query = 'SELECT * FROM pilots'; break;
                    case 'cabin-crew': query = 'SELECT * FROM cabin_crew'; break;
                    case 'routes': query = 'SELECT * FROM flight_routes'; break;
                    case 'runways': query = 'SELECT * FROM runways'; break;
                    case 'maintenance-staff': query = 'SELECT * FROM maintenance_staff'; break;
                    case 'passengers': query = 'SELECT * FROM passengers'; break;
                    case 'baggage': query = 'SELECT * FROM baggage'; break;
                    case 'tickets':
                        query = `
                            SELECT t.id, t.passenger_id, u.name as pax, t.class, t.seat_number, 'Confirmed' as payment, 'manual' as type 
                            FROM tickets t 
                            LEFT JOIN users u ON t.passenger_id = u.id
                            UNION ALL
                            SELECT b.id, b.user_id as passenger_id, COALESCE(b.passenger_name, u.name) as pax, b.travel_class as class, b.seat_preference as seat_number, 'Confirmed' as payment, 'chatbot' as type 
                            FROM chatbot_bookings b
                            LEFT JOIN users u ON b.user_id = u.id
                            WHERE b.booking_type = 'flight'
                        `;
                        break;
                    case 'lounge': query = 'SELECT * FROM lounge'; break;
                    case 'users': query = 'SELECT * FROM users'; break;
                    case 'roles': query = 'SELECT * FROM roles'; break;
                    case 'permissions': query = 'SELECT * FROM permissions'; break;
                    default: return;
                }
                const [dbData] = await db.query(query);
                data = dbData;
                await setCache(cacheKey, data, 600);
            }

            socket.emit('resource_data', { resourceType, data });
        } catch (error) {
            console.error(`[Socket] Error fetching ${resourceType}: `, error);
        }
    });

    socket.on('request_aircraft_stats', async () => {
        try {
            const [stats] = await db.query(`
                SELECT 
                    COUNT(*) as total,
                SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active,
                SUM(CASE WHEN status = 'Maintenance' THEN 1 ELSE 0 END) as maintenance,
                SUM(CASE WHEN status = 'Retired' THEN 1 ELSE 0 END) as retired
                FROM aircraft
                `);
            socket.emit('aircraft_stats_data', stats[0]);
        } catch (error) {
            console.error('[Socket] Error fetching aircraft stats:', error);
        }
    });

    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
    });
});

process.on('exit', (code) => {
    console.log(`About to exit with code: ${code} `);
});
