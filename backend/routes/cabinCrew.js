const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { emitUpdate } = require('../utils/socketLogger');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// GET Summary
router.get('/summary', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'On Duty' THEN 1 ELSE 0 END) as onDuty,
                SUM(CASE WHEN status = 'Off Duty' THEN 1 ELSE 0 END) as offDuty,
                SUM(CASE WHEN status = 'On Leave' THEN 1 ELSE 0 END) as onLeave
            FROM cabin_crew
        `);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET All
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT c.*, f.flight_no as assigned_flight_no, f.route as assigned_flight_route 
            FROM cabin_crew c 
            LEFT JOIN flights f ON c.assigned_flight_id = f.id 
            ORDER BY c.name ASC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET One
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM cabin_crew WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Crew member not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// CREATE
router.post('/', async (req, res) => {
    const { name, role, experience_years, assigned_flight_id, status } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO cabin_crew (name, role, experience_years, assigned_flight_id, status) VALUES (?, ?, ?, ?, ?)',
            [name, role, experience_years, assigned_flight_id || null, status || 'Off Duty']
        );
        emitUpdate(req, 'resource_created_cabin_crew', { id: result.insertId, ...req.body });
        emitUpdate(req, 'summary_updated', { resource: 'cabin_crew' });
        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// UPDATE
router.put('/:id', async (req, res) => {
    const { name, role, experience_years, assigned_flight_id, status } = req.body;
    try {
        await db.query(
            'UPDATE cabin_crew SET name=?, role=?, experience_years=?, assigned_flight_id=?, status=? WHERE id=?',
            [name, role, experience_years, assigned_flight_id || null, status, req.params.id]
        );
        emitUpdate(req, 'resource_updated_cabin_crew', { id: req.params.id, ...req.body });
        emitUpdate(req, 'summary_updated', { resource: 'cabin_crew' });
        res.json({ message: 'Updated successfully' });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Cabin Crew Login
router.post('/login', async (req, res) => {
    const { username, password, gmail } = req.body;

    try {
        if (gmail) {
            // Subsequent login using Gmail only
            const [rows] = await db.query('SELECT * FROM cabin_crew WHERE gmail = ?', [gmail]);
            if (rows.length === 0) {
                return res.status(401).json({ message: 'Gmail address not recognized. If this is your first login, use your credentials.' });
            }
            const crew = rows[0];
            const token = jwt.sign(
                { id: crew.id, type: 'crew', name: crew.name, role: crew.role },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );
            return res.json({ token, crew });
        } else if (username && password) {
            // First time login using Username/Password
            const [rows] = await db.query('SELECT * FROM cabin_crew WHERE username = ?', [username]);
            if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

            const crew = rows[0];

            // If they already have a gmail, they should use it (according to requirements)
            // But we'll allow them to login once more to see their status or redirect them
            if (crew.gmail) {
                return res.status(403).json({
                    message: 'Gmail linked. Please login using your Gmail address.',
                    hasGmail: true
                });
            }

            const isMatch = await bcrypt.compare(password, crew.password);
            if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

            // Successful first login - needs to provide Gmail
            res.json({
                needs_gmail: true,
                crewId: crew.id,
                message: 'Login successful. Please provide your Gmail address for future access.'
            });
        } else {
            res.status(400).json({ message: 'Please provide credentials or Gmail address.' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Set Gmail (for first time login completion)
router.post('/set-gmail', async (req, res) => {
    const { crewId, gmail } = req.body;
    try {
        // Check if gmail already exists
        const [existing] = await db.query('SELECT * FROM cabin_crew WHERE gmail = ?', [gmail]);
        if (existing.length > 0) return res.status(400).json({ message: 'This Gmail is already linked to another account.' });

        await db.query('UPDATE cabin_crew SET gmail = ? WHERE id = ?', [gmail, crewId]);

        const [rows] = await db.query('SELECT * FROM cabin_crew WHERE id = ?', [crewId]);
        const crew = rows[0];

        const token = jwt.sign(
            { id: crew.id, type: 'crew', name: crew.name, role: crew.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Gmail linked successfully. Use it for all future logins.',
            token,
            crew
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM cabin_crew WHERE id=?', [req.params.id]);
        emitUpdate(req, 'resource_deleted_cabin_crew', { id: req.params.id });
        emitUpdate(req, 'summary_updated', { resource: 'cabin_crew' });
        res.json({ message: 'Deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
