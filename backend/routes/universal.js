const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { emitUpdate } = require('../utils/socketLogger');
const { getCache, setCache, delCache, delCacheByPattern } = require('../utils/redis');

// Map frontend resource names to DB tables
const resourceMap = {
    'ground-staff': 'staff_ground',
    'security-staff': 'staff_security',
    'baggage-staff': 'staff_baggage',
    'maintenance-staff': 'staff_maintenance',
    'terminals': 'terminals',
    'gates': 'gates',
    'counters': 'counters',
    'runways': 'runways',
    'passengers': 'passengers',
    'bookings': 'bookings',
    'tickets': 'tickets',
    'boarding-passes': 'boarding_passes',
    'seat-assignments': 'seat_assignments',
    'baggage': 'baggage',
    'checkin-bags': 'checkin_bags',
    'lost-found': 'lost_found',
    'lounge': 'lounge',
    'surveillance': 'surveillance',
    'emergency': 'emergency_response',
    'incidents': 'emergency_response',
    'transport-services': 'transport_services',
    'chatbot-bookings': 'chatbot_bookings'
};

// Middleware to resolve table name
const resolveTable = (req, res, next) => {
    const resource = req.params.resource;
    const table = resourceMap[resource];
    if (!table) return res.status(404).json({ error: 'Invalid resource type' });
    req.tableName = table;
    next();
};

// --- REPORTS ENDPOINTS (Static specialized routes first) ---
router.get('/reports/flights', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, flight_no, status, delay_reason, 
            TIMESTAMPDIFF(MINUTE, departure_time, NOW()) as delay_minutes 
            FROM flights 
            ORDER BY departure_time DESC
        `);
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/reports/passengers', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT f.flight_no, 
                   COUNT(b.id) as total_booked,
                   SUM(CASE WHEN p.status = 'Checked In' THEN 1 ELSE 0 END) as checked_in
            FROM flights f
            LEFT JOIN bookings b ON f.id = b.flight_id
            LEFT JOIN passengers p ON b.passenger_id = p.id
            GROUP BY f.id
        `);
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- GENERIC RESOURCE ENDPOINTS ---

// GET SUMMARY (Count) - Must be above /:resource/:id to avoid conflict
router.get('/:resource/summary', resolveTable, async (req, res) => {
    try {
        const cacheKey = `resource:${req.params.resource}:summary`;
        const cachedSummary = await getCache(cacheKey);
        if (cachedSummary) return res.json(cachedSummary);

        const [rows] = await db.query(`SELECT COUNT(*) as total FROM ${req.tableName}`);

        // Add specific status counts if status column exists
        let active = 0, inactive = 0;
        try {
            const [statusRows] = await db.query(`
                SELECT 
                    SUM(CASE WHEN status IN ('Active', 'Open', 'Confirmed', 'Found', 'On Duty') THEN 1 ELSE 0 END) as active,
                    SUM(CASE WHEN status IN ('Inactive', 'Closed', 'Cancelled', 'Lost', 'Off Duty') THEN 1 ELSE 0 END) as inactive
                FROM ${req.tableName}
            `);
            if (statusRows[0]) {
                active = statusRows[0].active || 0;
                inactive = statusRows[0].inactive || 0;
            }
        } catch (e) {
            // If query fails, just report total
            active = rows[0].total;
        }

        const summaryData = { total: rows[0].total, active, inactive };
        await setCache(cacheKey, summaryData, 300); // 5 mins cache
        res.json(summaryData);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET ALL
router.get('/:resource', resolveTable, async (req, res) => {
    try {
        const cacheKey = `resource:${req.params.resource}:all`;
        const cachedData = await getCache(cacheKey);
        if (cachedData) return res.json(cachedData);

        let query = `SELECT * FROM ${req.tableName}`;

        // Special joins
        if (req.params.resource === 'baggage') {
            query = `
                SELECT b.*, p.name as passenger_name 
                FROM baggage b
                LEFT JOIN passengers p ON b.passenger_id = p.id
            `;
        } else if (req.params.resource === 'lost-found') {
            query = `
                SELECT lf.*, b.weight as baggage_info, p.name as passenger_name
                FROM lost_found lf
                LEFT JOIN baggage b ON lf.baggage_id = b.id
                LEFT JOIN passengers p ON b.passenger_id = p.id
            `;
        }

        const [rows] = await db.query(query);
        await setCache(cacheKey, rows, 600); // 10 mins cache
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET ONE BY ID
router.get('/:resource/:id', resolveTable, async (req, res) => {
    try {
        const cacheKey = `resource:${req.params.resource}:one:${req.params.id}`;
        const cachedItem = await getCache(cacheKey);
        if (cachedItem) return res.json(cachedItem);

        const [rows] = await db.query(`SELECT * FROM ${req.tableName} WHERE id = ?`, [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Item not found' });

        await setCache(cacheKey, rows[0], 600);
        res.json(rows[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Helper to filter keys that exist in the table
const filterDataForTable = async (tableName, data) => {
    const [cols] = await db.query(`DESCRIBE ${tableName}`);
    const validKeys = cols.map(c => c.Field);
    const filtered = {};
    Object.keys(data).forEach(k => {
        if (validKeys.includes(k) && k !== 'id') {
            filtered[k] = data[k];
        }
    });
    return filtered;
};

// CREATE
router.post('/:resource', resolveTable, async (req, res) => {
    try {
        const rawData = req.body;
        const data = await filterDataForTable(req.tableName, rawData);

        const keys = Object.keys(data);
        if (keys.length === 0) return res.status(400).json({ error: 'No valid data provided for this table' });

        const values = keys.map(k => data[k]);
        const placeholders = keys.map(() => '?').join(',');
        const query = `INSERT INTO ${req.tableName} (${keys.join(',')}) VALUES (${placeholders})`;

        const [result] = await db.query(query, values);
        const newItem = { id: result.insertId, ...data };

        // Invalidate caches
        await delCacheByPattern(`resource:${req.params.resource}:*`);

        emitUpdate(req, `resource_created_${req.params.resource}`, newItem);
        emitUpdate(req, 'summary_updated', { resource: req.params.resource });
        res.status(201).json(newItem);
    } catch (e) { res.status(400).json({ error: e.message }); }
});

// UPDATE
router.put('/:resource/:id', resolveTable, async (req, res) => {
    try {
        const rawData = req.body;
        const data = await filterDataForTable(req.tableName, rawData);

        const keys = Object.keys(data);
        if (keys.length === 0) return res.json({ message: 'No valid changes for this table' });

        const setClause = keys.map(k => `${k} = ?`).join(',');
        const values = [...keys.map(k => data[k]), req.params.id];

        await db.query(`UPDATE ${req.tableName} SET ${setClause} WHERE id = ?`, values);

        // Invalidate caches
        await delCacheByPattern(`resource:${req.params.resource}:*`);

        emitUpdate(req, `resource_updated_${req.params.resource}`, { id: req.params.id, ...data });
        emitUpdate(req, 'summary_updated', { resource: req.params.resource });
        res.json({ message: 'Updated' });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

// DELETE
router.delete('/:resource/:id', resolveTable, async (req, res) => {
    try {
        await db.query(`DELETE FROM ${req.tableName} WHERE id = ?`, [req.params.id]);

        // Invalidate caches
        await delCacheByPattern(`resource:${req.params.resource}:*`);

        emitUpdate(req, `resource_deleted_${req.params.resource}`, { id: req.params.id });
        emitUpdate(req, 'summary_updated', { resource: req.params.resource });
        res.json({ message: 'Deleted' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
