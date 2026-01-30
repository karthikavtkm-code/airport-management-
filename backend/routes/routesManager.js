const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { emitUpdate } = require('../utils/socketLogger');

// --- LOCATIONS (Origins/Destinations) ---
router.get('/locations', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM locations ORDER BY city ASC');
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/locations', async (req, res) => {
    try {
        const { city, airport_name, airport_code, country, status } = req.body;
        const [result] = await db.query(
            'INSERT INTO locations (city, airport_name, airport_code, country, status) VALUES (?, ?, ?, ?, ?)',
            [city, airport_name, airport_code, country, status || 'Active']
        );
        emitUpdate(req, 'resource_created_locations', { id: result.insertId, ...req.body });
        res.json({ id: result.insertId, ...req.body });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

router.put('/locations/:id', async (req, res) => {
    try {
        const { city, airport_name, airport_code, country, status } = req.body;
        await db.query(
            'UPDATE locations SET city=?, airport_name=?, airport_code=?, country=?, status=? WHERE id=?',
            [city, airport_name, airport_code, country, status, req.params.id]
        );
        emitUpdate(req, 'resource_updated_locations', { id: req.params.id, ...req.body });
        res.json({ message: 'Updated' });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/locations/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM locations WHERE id=?', [req.params.id]);
        emitUpdate(req, 'resource_deleted_locations', { id: req.params.id });
        res.json({ message: 'Deleted' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- ROUTES ---
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT r.*, 
                   o.city as origin_city, o.airport_code as origin_code, 
                   d.city as dest_city, d.airport_code as dest_code,
                   (SELECT COUNT(*) FROM route_stops WHERE route_id = r.id) as stops_count
            FROM routes r
            JOIN locations o ON r.origin_id = o.id
            JOIN locations d ON r.destination_id = d.id
            ORDER BY r.route_name ASC
        `);
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/summary', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active,
                SUM(CASE WHEN status = 'Inactive' THEN 1 ELSE 0 END) as inactive
            FROM routes
        `);
        res.json(rows[0]);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT r.*, 
                   o.city as origin_city, o.airport_code as origin_code, o.airport_name as origin_name, o.country as origin_country,
                   d.city as dest_city, d.airport_code as dest_code, d.airport_name as dest_name, d.country as dest_country
            FROM routes r
            JOIN locations o ON r.origin_id = o.id
            JOIN locations d ON r.destination_id = d.id
            WHERE r.id = ?
        `, [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Route not found' });

        // Fetch stops
        const [stops] = await db.query(`
            SELECT s.*, l.city, l.airport_code, l.airport_name
            FROM route_stops s
            JOIN locations l ON s.location_id = l.id
            WHERE s.route_id = ?
            ORDER BY s.ordering ASC
        `, [req.params.id]);

        res.json({ ...rows[0], stops });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
    try {
        const { route_name, origin_id, destination_id, distance, duration, status } = req.body;
        const [result] = await db.query(
            'INSERT INTO routes (route_name, origin_id, destination_id, distance, duration, status) VALUES (?, ?, ?, ?, ?, ?)',
            [route_name, origin_id, destination_id, distance, duration, status || 'Active']
        );
        emitUpdate(req, 'resource_created_routes', { id: result.insertId, ...req.body });
        emitUpdate(req, 'summary_updated', { resource: 'routes' });
        res.json({ id: result.insertId, ...req.body });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

router.put('/:id', async (req, res) => {
    try {
        const { route_name, origin_id, destination_id, distance, duration, status } = req.body;
        await db.query(
            'UPDATE routes SET route_name=?, origin_id=?, destination_id=?, distance=?, duration=?, status=? WHERE id=?',
            [route_name, origin_id, destination_id, distance, duration, status, req.params.id]
        );
        emitUpdate(req, 'resource_updated_routes', { id: req.params.id, ...req.body });
        emitUpdate(req, 'summary_updated', { resource: 'routes' });
        res.json({ message: 'Updated' });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM routes WHERE id=?', [req.params.id]);
        emitUpdate(req, 'resource_deleted_routes', { id: req.params.id });
        emitUpdate(req, 'summary_updated', { resource: 'routes' });
        res.json({ message: 'Deleted' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- STOPS ---
router.get('/stops/all', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT s.*, r.route_name, l.city, l.airport_code 
            FROM route_stops s
            JOIN routes r ON s.route_id = r.id
            JOIN locations l ON s.location_id = l.id
            ORDER BY r.route_name ASC, s.ordering ASC
        `);
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/stops', async (req, res) => {
    try {
        const { route_id, location_id, arrival_time, departure_time, duration, status, ordering } = req.body;
        const [result] = await db.query(
            'INSERT INTO route_stops (route_id, location_id, arrival_time, departure_time, duration, status, ordering) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [route_id, location_id, arrival_time, departure_time, duration, status || 'Scheduled', ordering || 1]
        );
        emitUpdate(req, 'resource_created_route_stops', { id: result.insertId, ...req.body });
        res.json({ id: result.insertId, ...req.body });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

router.put('/stops/:id', async (req, res) => {
    try {
        const { route_id, location_id, arrival_time, departure_time, duration, status, ordering } = req.body;
        await db.query(
            'UPDATE route_stops SET route_id=?, location_id=?, arrival_time=?, departure_time=?, duration=?, status=?, ordering=? WHERE id=?',
            [route_id, location_id, arrival_time, departure_time, duration, status, ordering, req.params.id]
        );
        emitUpdate(req, 'resource_updated_route_stops', { id: req.params.id, ...req.body });
        res.json({ message: 'Updated' });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/stops/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM route_stops WHERE id=?', [req.params.id]);
        emitUpdate(req, 'resource_deleted_route_stops', { id: req.params.id });
        res.json({ message: 'Deleted' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
