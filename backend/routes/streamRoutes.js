const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { getCache, setCache, delCache } = require('../utils/redis');

/**
 * Get live flight streaming data
 * Returns real-time flight information for displays
 */
router.get('/live', async (req, res) => {
    try {
        const { type, limit = 20 } = req.query;

        let query = `
            SELECT 
                id,
                flight_no,
                airline,
                route,
                origin,
                destination,
                departure_time,
                arrival_time,
                status,
                gate,
                terminal,
                aircraft_type,
                boarding_status,
                delay_minutes,
                updated_at
            FROM flights
            WHERE DATE(departure_time) >= CURDATE()
        `;

        const params = [];

        // Filter by type (arrivals/departures)
        if (type === 'arrivals') {
            query += ` AND arrival_time IS NOT NULL ORDER BY arrival_time ASC`;
        } else if (type === 'departures') {
            query += ` ORDER BY departure_time ASC`;
        } else {
            query += ` ORDER BY departure_time ASC`;
        }

        query += ` LIMIT ?`;
        params.push(parseInt(limit));

        const cacheKey = `signage:live:${type || 'all'}:${limit}`;
        const cachedData = await getCache(cacheKey);
        if (cachedData) return res.json(cachedData);

        const [flights] = await db.query(query, params);

        // Format flight data for streaming
        const streamData = flights.map(flight => {
            const [origin, destination] = flight.route ? flight.route.split(' → ') : [flight.origin || 'N/A', flight.destination || 'N/A'];

            return {
                id: flight.id,
                flightNo: flight.flight_no,
                airline: flight.airline || extractAirline(flight.flight_no),
                origin,
                destination,
                route: flight.route,
                departureTime: flight.departure_time,
                arrivalTime: flight.arrival_time,
                status: flight.status,
                gate: flight.gate || 'TBD',
                terminal: flight.terminal || 'T1',
                aircraftType: flight.aircraft_type,
                boardingStatus: flight.boarding_status || determineBoardingStatus(flight),
                delayMinutes: flight.delay_minutes || 0,
                isDelayed: flight.status === 'Delayed',
                isCancelled: flight.status === 'Cancelled',
                isBoarding: flight.status === 'Boarding',
                updatedAt: flight.updated_at
            };
        });

        const responseData = {
            success: true,
            timestamp: new Date().toISOString(),
            count: streamData.length,
            flights: streamData
        };

        await setCache(cacheKey, responseData, 60); // 1 min cache for signage
        res.json(responseData);

    } catch (error) {
        console.error('[Flight Stream Error]', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch live flight data',
            error: error.message
        });
    }
});

/**
 * Get flight streaming data by terminal
 */
router.get('/terminal/:terminal', async (req, res) => {
    try {
        const { terminal } = req.params;
        const { limit = 10 } = req.query;

        const cacheKey = `signage:terminal:${terminal}:${limit}`;
        const cachedData = await getCache(cacheKey);
        if (cachedData) return res.json(cachedData);

        const [flights] = await db.query(`
            SELECT 
                id, flight_no, airline, route, departure_time, arrival_time,
                status, gate, terminal, boarding_status, delay_minutes
            FROM flights
            WHERE terminal = ? 
            AND DATE(departure_time) >= CURDATE()
            AND status NOT IN ('Completed', 'Cancelled')
            ORDER BY departure_time ASC
            LIMIT ?
        `, [terminal, parseInt(limit)]);

        const streamData = flights.map(flight => ({
            id: flight.id,
            flightNo: flight.flight_no,
            airline: flight.airline || extractAirline(flight.flight_no),
            route: flight.route,
            departureTime: flight.departure_time,
            status: flight.status,
            gate: flight.gate || 'TBD',
            boardingStatus: flight.boarding_status || determineBoardingStatus(flight),
            delayMinutes: flight.delay_minutes || 0
        }));

        const responseData = {
            success: true,
            terminal,
            flights: streamData
        };

        await setCache(cacheKey, responseData, 60);
        res.json(responseData);

    } catch (error) {
        console.error('[Terminal Stream Error]', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch terminal flight data'
        });
    }
});

/**
 * Get flight streaming data by gate
 */
router.get('/gate/:gate', async (req, res) => {
    try {
        const { gate } = req.params;

        const [flights] = await db.query(`
            SELECT 
                id, flight_no, airline, route, departure_time, arrival_time,
                status, gate, terminal, boarding_status, delay_minutes
            FROM flights
            WHERE gate = ? 
            AND DATE(departure_time) >= CURDATE()
            AND status NOT IN ('Completed')
            ORDER BY departure_time ASC
            LIMIT 5
        `, [gate]);

        const streamData = flights.map(flight => ({
            id: flight.id,
            flightNo: flight.flight_no,
            airline: flight.airline || extractAirline(flight.flight_no),
            route: flight.route,
            departureTime: flight.departure_time,
            status: flight.status,
            boardingStatus: flight.boarding_status || determineBoardingStatus(flight),
            delayMinutes: flight.delay_minutes || 0
        }));

        res.json({
            success: true,
            gate,
            flights: streamData
        });

    } catch (error) {
        console.error('[Gate Stream Error]', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch gate flight data'
        });
    }
});

/**
 * Get active advertisements for display
 */
router.get('/ads', async (req, res) => {
    try {
        const { location, terminal, gate } = req.query;
        const currentTime = new Date();

        let query = `
            SELECT 
                id, title, ad_type, content_url, display_location,
                start_time, end_time, duration_seconds, priority,
                status, created_at
            FROM airport_ads
            WHERE status = 'Active'
            AND (start_time IS NULL OR start_time <= NOW())
            AND (end_time IS NULL OR end_time >= NOW())
        `;

        const params = [];

        // Filter by location
        if (location) {
            query += ` AND display_location LIKE ?`;
            params.push(`%${location}%`);
        } else if (terminal) {
            query += ` AND display_location LIKE ?`;
            params.push(`%Terminal ${terminal}%`);
        } else if (gate) {
            query += ` AND display_location LIKE ?`;
            params.push(`%Gate ${gate}%`);
        }

        query += ` ORDER BY priority DESC, created_at DESC LIMIT 10`;

        const cacheKey = `ads:list:${location || 'all'}:${terminal || 'all'}:${gate || 'all'}`;
        const cachedAds = await getCache(cacheKey);
        if (cachedAds) return res.json(cachedAds);

        const [ads] = await db.query(query, params);

        const responseData = {
            success: true,
            count: ads.length,
            ads: ads.map(ad => ({
                id: ad.id,
                title: ad.title,
                type: ad.ad_type,
                contentUrl: ad.content_url,
                location: ad.display_location,
                duration: ad.duration_seconds || 10,
                priority: ad.priority || 1,
                startTime: ad.start_time,
                endTime: ad.end_time
            }))
        };

        await setCache(cacheKey, responseData, 300); // 5 mins cache for ads
        res.json(responseData);

    } catch (error) {
        console.error('[Ads Fetch Error]', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch advertisements',
            ads: [] // Return empty array as fallback
        });
    }
});

/**
 * Create or schedule new advertisement
 */
router.post('/ads', async (req, res) => {
    try {
        const {
            title,
            adType,
            contentUrl,
            displayLocation,
            startTime,
            endTime,
            durationSeconds,
            priority
        } = req.body;

        // Validation
        if (!title || !adType || !displayLocation) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: title, adType, displayLocation'
            });
        }

        const [result] = await db.query(`
            INSERT INTO airport_ads 
            (title, ad_type, content_url, display_location, start_time, end_time, duration_seconds, priority, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Active')
        `, [
            title,
            adType,
            contentUrl,
            displayLocation,
            startTime || null,
            endTime || null,
            durationSeconds || 10,
            priority || 1
        ]);

        // Invalidate ad caches
        const { delCacheByPattern } = require('../utils/redis');
        await delCacheByPattern('ads:list:*');

        // Emit socket event for real-time update
        const io = req.app.get('io');
        if (io) {
            io.emit('ad_created', {
                id: result.insertId,
                title,
                location: displayLocation
            });
        }

        res.json({
            success: true,
            message: 'Advertisement created successfully',
            adId: result.insertId
        });

    } catch (error) {
        console.error('[Ad Creation Error]', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create advertisement'
        });
    }
});

/**
 * Update advertisement status
 */
router.patch('/ads/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['Active', 'Paused', 'Scheduled', 'Expired'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be: Active, Paused, Scheduled, or Expired'
            });
        }

        await db.query(`
            UPDATE airport_ads 
            SET status = ?, updated_at = NOW()
            WHERE id = ?
        `, [status, id]);

        // Invalidate ad caches
        const { delCacheByPattern } = require('../utils/redis');
        await delCacheByPattern('ads:list:*');

        // Emit socket event
        const io = req.app.get('io');
        if (io) {
            io.emit('ad_status_changed', { id, status });
        }

        res.json({
            success: true,
            message: `Advertisement ${status.toLowerCase()}`
        });

    } catch (error) {
        console.error('[Ad Update Error]', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update advertisement status'
        });
    }
});

/**
 * Delete advertisement
 */
router.delete('/ads/:id', async (req, res) => {
    try {
        const { id } = req.params;

        await db.query('DELETE FROM airport_ads WHERE id = ?', [id]);

        // Invalidate ad caches
        const { delCacheByPattern } = require('../utils/redis');
        await delCacheByPattern('ads:list:*');

        // Emit socket event
        const io = req.app.get('io');
        if (io) {
            io.emit('ad_deleted', { id });
        }

        res.json({
            success: true,
            message: 'Advertisement deleted successfully'
        });

    } catch (error) {
        console.error('[Ad Deletion Error]', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete advertisement'
        });
    }
});

// Helper functions
function extractAirline(flightNo) {
    if (!flightNo) return 'Unknown';
    const match = flightNo.match(/^([A-Z]{2})/);
    return match ? match[1] : 'Unknown';
}

function determineBoardingStatus(flight) {
    if (!flight.status) return 'Scheduled';

    const status = flight.status.toLowerCase();
    if (status.includes('boarding')) return 'Boarding';
    if (status.includes('departed') || status.includes('in flight')) return 'Departed';
    if (status.includes('arrived') || status.includes('completed')) return 'Arrived';
    if (status.includes('delayed')) return 'Delayed';
    if (status.includes('cancelled')) return 'Cancelled';

    // Check time-based boarding status
    const now = new Date();
    const departure = new Date(flight.departure_time);
    const minutesUntilDeparture = (departure - now) / (1000 * 60);

    if (minutesUntilDeparture <= 30 && minutesUntilDeparture > 0) {
        return 'Boarding Soon';
    }

    return 'Scheduled';
}

/**
 * Get all available video streams and their status
 */
router.get('/live-streams', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM video_streams');
        res.json({
            success: true,
            streams: rows
        });
    } catch (error) {
        console.error('[Stream Status Error]', error);
        res.status(500).json({ success: false, message: 'Failed to fetch streams' });
    }
});

/**
 * Get internal system status for streams
 */
router.get('/status', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT name, category, status as state, health_score as health FROM video_streams');
        res.json({
            success: true,
            streams: rows,
            system_health: 'Optimal'
        });
    } catch (error) {
        console.error('[Status Error]', error);
        res.status(500).json({ success: false, message: 'Failed to fetch status' });
    }
});

module.exports = router;
