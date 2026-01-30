const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const { emitUpdate } = require('../utils/socketLogger');
const { getCache, setCache, delCache, delCacheByPattern } = require('../utils/redis');

// Get all flights (Requires View permission)
router.get('/', verifyToken, checkPermission('Flights', 'View'), async (req, res) => {
    try {
        const cacheKey = 'flights:all';
        const cachedFlights = await getCache(cacheKey);

        if (cachedFlights) {
            return res.json(cachedFlights);
        }

        const [flights] = await db.query(`
            SELECT f.*, g.status as gate_status 
            FROM flights f
            LEFT JOIN gates g ON f.gate = g.gate
            ORDER BY f.departure_time DESC
        `);

        await setCache(cacheKey, flights, 300); // 5 mins cache
        res.json(flights);
    } catch (error) {
        console.error('Error fetching flights:', error);
        res.status(500).json({ message: 'Failed to fetch flights' });
    }
});

// Get single flight by ID (Requires View permission)
router.get('/:id', verifyToken, checkPermission('Flights', 'View'), async (req, res) => {
    try {
        const cacheKey = `flights:one:${req.params.id}`;
        const cachedFlight = await getCache(cacheKey);

        if (cachedFlight) {
            return res.json(cachedFlight);
        }

        const [flights] = await db.query(
            'SELECT * FROM flights WHERE id = ?',
            [req.params.id]
        );

        if (flights.length === 0) {
            return res.status(404).json({ message: 'Flight not found' });
        }

        await setCache(cacheKey, flights[0], 600); // 10 mins cache
        res.json(flights[0]);
    } catch (error) {
        console.error('Error fetching flight:', error);
        res.status(500).json({ message: 'Failed to fetch flight' });
    }
});

// Create new flight (Requires Create permission)
router.post('/', verifyToken, checkPermission('Flights', 'Create'), async (req, res) => {
    try {
        const {
            flight_no, airline, aircraft, pilot, route,
            departure_time, arrival_time,
            estimated_departure_time, estimated_arrival_time,
            status, delay_reason, gate, crew_count
        } = req.body;

        if (!flight_no || !aircraft || !pilot || !route || !departure_time || !arrival_time) {
            return res.status(400).json({
                message: 'Required fields: flight_no, aircraft, pilot, route, departure_time, arrival_time'
            });
        }

        const [result] = await db.query(
            `INSERT INTO flights 
            (flight_no, airline, aircraft, pilot, route, departure_time, arrival_time, estimated_departure_time, estimated_arrival_time, status, delay_reason, gate, crew_count) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                flight_no, airline, aircraft, pilot, route,
                departure_time, arrival_time,
                estimated_departure_time || departure_time,
                estimated_arrival_time || arrival_time,
                status || 'Scheduled',
                delay_reason || null,
                gate || null,
                crew_count || 0
            ]
        );

        const newFlight = {
            id: result.insertId,
            flight_no,
            aircraft,
            pilot,
            route,
            departure_time,
            arrival_time,
            status: status || 'Scheduled',
            gate,
            crew_count
        };

        // Invalidate flight caches
        await delCache('flights:all');
        await delCache('flights:summary');
        await delCacheByPattern('signage:*');

        emitUpdate(req, 'resource_created_flights', { id: result.insertId, ...req.body });
        emitUpdate(req, 'flight_stats_updated', {});
        res.status(201).json(newFlight);
    } catch (error) {
        console.error('Error creating flight:', error);
        res.status(500).json({ message: 'Failed to create flight' });
    }
});

// Update flight (Requires Edit permission)
router.put('/:id', verifyToken, checkPermission('Flights', 'Edit'), async (req, res) => {
    try {
        const {
            flight_no, airline, aircraft, pilot, route,
            departure_time, arrival_time,
            estimated_departure_time, estimated_arrival_time,
            status, delay_reason, gate, crew_count
        } = req.body;

        const [result] = await db.query(
            `UPDATE flights SET 
            flight_no = ?, airline = ?, aircraft = ?, pilot = ?, route = ?,
            departure_time = ?, arrival_time = ?, 
            estimated_departure_time = ?, estimated_arrival_time = ?,
            status = ?, delay_reason = ?,
            gate = ?, crew_count = ?
            WHERE id = ?`,
            [
                flight_no, airline, aircraft, pilot, route,
                departure_time, arrival_time,
                estimated_departure_time, estimated_arrival_time,
                status, delay_reason,
                gate, crew_count,
                req.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Flight not found' });
        }

        const updatedFlight = {
            id: req.params.id, flight_no, airline, aircraft, pilot, route,
            departure_time, arrival_time, estimated_departure_time, estimated_arrival_time,
            status, delay_reason, gate, crew_count
        };
        // Invalidate flight caches
        await delCache('flights:all');
        await delCache(`flights:one:${req.params.id}`);
        await delCache('flights:summary');
        await delCacheByPattern('signage:*');

        emitUpdate(req, 'resource_updated_flights', updatedFlight);
        emitUpdate(req, 'flight_stats_updated', {});
        res.json({ message: 'Flight updated successfully', flight: updatedFlight });
    } catch (error) {
        console.error('Error updating flight:', error);
        res.status(500).json({ message: 'Failed to update flight' });
    }
});

// Delete flight (Requires Delete permission)
router.delete('/:id', verifyToken, checkPermission('Flights', 'Delete'), async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM flights WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Flight not found' });
        }

        // Invalidate flight caches
        await delCache('flights:all');
        await delCache(`flights:one:${req.params.id}`);
        await delCache('flights:summary');
        await delCacheByPattern('signage:*');

        emitUpdate(req, 'resource_deleted_flights', { id: req.params.id });
        emitUpdate(req, 'flight_stats_updated', {});
        res.json({ message: 'Flight deleted successfully' });
    } catch (error) {
        console.error('Error deleting flight:', error);
        res.status(500).json({ message: 'Failed to delete flight' });
    }
});

// Get flight reporting and time-series data for analytics
router.get('/stats/analytics', verifyToken, checkPermission('Flights', 'View'), async (req, res) => {
    try {
        // Daily flight volume (last 7 days)
        const [volume] = await db.query(`
            SELECT DATE(departure_time) as date, COUNT(*) as count 
            FROM flights 
            WHERE departure_time >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
            GROUP BY DATE(departure_time)
            ORDER BY date ASC
        `);

        // Status distribution
        const [distribution] = await db.query(`
            SELECT status, COUNT(*) as value 
            FROM flights 
            GROUP BY status
        `);

        // Passenger load trend
        const [paxTrends] = await db.query(`
            SELECT DATE(departure_time) as date, SUM(passenger_count) as total_pax
            FROM flights
            WHERE departure_time >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
            GROUP BY DATE(departure_time)
            ORDER BY date ASC
        `);

        res.json({ volume, distribution, paxTrends });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        res.status(500).json({ message: 'Failed to fetch analytics' });
    }
});

// Get delay prediction data (Mock AI Logic base)
router.get('/stats/predictions', verifyToken, async (req, res) => {
    try {
        // In a real app, this would query an ML model service
        // Here we simulate it by finding flights with weather-impacted routes or historical issues
        const [highRisk] = await db.query(`
            SELECT flight_no, route, departure_time, status,
                   (CASE 
                        WHEN status = 'Delayed' THEN 95
                        WHEN route LIKE '%LHR%' OR route LIKE '%JFK%' THEN FLOOR(RAND() * 40 + 50)
                        ELSE FLOOR(RAND() * 30 + 10)
                    END) as delay_probability
            FROM flights
            WHERE status NOT IN ('Arrived', 'Cancelled')
            AND departure_time >= NOW()
            ORDER BY delay_probability DESC
            LIMIT 5
        `);
        res.json(highRisk);
    } catch (error) {
        res.status(500).json({ message: 'Prediction engine unavailable' });
    }
});

// Get flight statistics summary
router.get('/stats/summary', async (req, res) => {
    try {
        const cacheKey = 'flights:summary';
        const cachedSummary = await getCache(cacheKey);

        if (cachedSummary) {
            return res.json(cachedSummary);
        }

        const [stats] = await db.query(`
            SELECT 
                COUNT(*) as total,
                COUNT(CASE WHEN DATE(departure_time) = CURDATE() THEN 1 END) as today,
                COUNT(CASE WHEN status = 'Delayed' THEN 1 END) as \`delayed\`,
                COUNT(CASE WHEN status = 'Cancelled' THEN 1 END) as cancelled,
                COUNT(CASE WHEN status = 'On Time' THEN 1 END) as onTime,
                COUNT(CASE WHEN status = 'In Flight' THEN 1 END) as inFlight,
                COUNT(CASE WHEN status = 'Boarding' THEN 1 END) as boarding
            FROM flights
        `);

        await setCache(cacheKey, stats[0], 120); // 2 mins cache
        res.json(stats[0]);
    } catch (error) {
        console.error('Error fetching flight stats:', error);
        res.status(500).json({ message: 'Failed to fetch flight statistics' });
    }
});

module.exports = router;
