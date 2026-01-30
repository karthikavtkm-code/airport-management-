const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');
const { emitUpdate } = require('../utils/socketLogger');

dotenv.config({ path: path.join(__dirname, '../.env') });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'airport_db_5'
};

const pool = mysql.createPool(dbConfig);

// GET Summary Stats
router.get('/summary', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active,
                SUM(CASE WHEN status = 'Maintenance' THEN 1 ELSE 0 END) as maintenance,
                SUM(CASE WHEN status = 'Retired' THEN 1 ELSE 0 END) as retired
            FROM aircraft
        `);
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET All Aircraft
router.get('/', async (req, res) => {
    try {
        /*
         *  If validation/filtering is needed:
         *  const { status } = req.query;
         *  let query = 'SELECT * FROM aircraft';
         *  if (status) query += ' WHERE status = ?';
         */
        const [rows] = await pool.query('SELECT * FROM aircraft ORDER BY id DESC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET Single Aircraft
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM aircraft WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Aircraft not found' });
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST Add Aircraft
router.post('/', async (req, res) => {
    const { registration_number, model, brand, capacity, type, manufacture_year, status } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO aircraft (registration_number, model, brand, capacity, type, manufacture_year, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [registration_number, model, brand, capacity, type, manufacture_year, status || 'Active']
        );
        const [newAircraft] = await pool.query('SELECT * FROM aircraft WHERE id = ?', [result.insertId]);
        emitUpdate(req, 'resource_created_aircraft', newAircraft[0]);
        emitUpdate(req, 'summary_updated', { resource: 'aircraft' });
        res.status(201).json(newAircraft[0]);
    } catch (err) {
        console.error(err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Registration number already exists' });
        }
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT Update Aircraft
router.put('/:id', async (req, res) => {
    const { registration_number, model, brand, capacity, type, manufacture_year, status, last_service_date, next_service_due, issues, maintenance_status } = req.body;
    try {
        await pool.query(
            `UPDATE aircraft SET 
                registration_number = ?, 
                model = ?, 
                brand = ?, 
                capacity = ?, 
                type = ?, 
                manufacture_year = ?, 
                status = ?,
                last_service_date = ?,
                next_service_due = ?,
                issues = ?,
                maintenance_status = ?
            WHERE id = ?`,
            [registration_number, model, brand, capacity, type, manufacture_year, status, last_service_date, next_service_due, issues, maintenance_status, req.params.id]
        );
        const [updatedAircraft] = await pool.query('SELECT * FROM aircraft WHERE id = ?', [req.params.id]);
        emitUpdate(req, 'resource_updated_aircraft', updatedAircraft[0]);
        emitUpdate(req, 'summary_updated', { resource: 'aircraft' });
        res.json(updatedAircraft[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE Aircraft
router.delete('/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM aircraft WHERE id = ?', [req.params.id]);
        emitUpdate(req, 'resource_deleted_aircraft', { id: req.params.id });
        emitUpdate(req, 'summary_updated', { resource: 'aircraft' });
        res.json({ message: 'Aircraft deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
