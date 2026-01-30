const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { emitUpdate } = require('../utils/socketLogger');

// GET Summary
router.get('/summary', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'On Duty' THEN 1 ELSE 0 END) as onDuty,
                SUM(CASE WHEN status = 'Off Duty' THEN 1 ELSE 0 END) as offDuty,
                SUM(CASE WHEN status = 'In Training' THEN 1 ELSE 0 END) as inTraining
            FROM pilots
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
            SELECT p.*, f.flight_no as assigned_flight_no, f.route as assigned_flight_route 
            FROM pilots p 
            LEFT JOIN flights f ON p.assigned_flight_id = f.id 
            ORDER BY p.name ASC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET One
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM pilots WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Pilot not found' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// CREATE
router.post('/', async (req, res) => {
    const { name, age, license_no, experience_years, qualification, assigned_flight_id, status } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO pilots (name, age, license_no, experience_years, qualification, assigned_flight_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, age, license_no, experience_years, qualification, assigned_flight_id || null, status || 'Off Duty']
        );
        emitUpdate(req, 'resource_created_pilots', { id: result.insertId, ...req.body });
        emitUpdate(req, 'summary_updated', { resource: 'pilots' });
        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// UPDATE
router.put('/:id', async (req, res) => {
    const { name, age, license_no, experience_years, qualification, assigned_flight_id, status } = req.body;
    try {
        await db.query(
            'UPDATE pilots SET name=?, age=?, license_no=?, experience_years=?, qualification=?, assigned_flight_id=?, status=? WHERE id=?',
            [name, age, license_no, experience_years, qualification, assigned_flight_id, status, req.params.id]
        );
        emitUpdate(req, 'resource_updated_pilots', { id: req.params.id, ...req.body });
        emitUpdate(req, 'summary_updated', { resource: 'pilots' });
        res.json({ message: 'Updated successfully' });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE
router.delete('/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM pilots WHERE id=?', [req.params.id]);
        emitUpdate(req, 'resource_deleted_pilots', { id: req.params.id });
        emitUpdate(req, 'summary_updated', { resource: 'pilots' });
        res.json({ message: 'Deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
