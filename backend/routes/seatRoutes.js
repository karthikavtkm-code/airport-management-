const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const db = require('../config/db');

// GET /api/seats/flight/:flightId - Get all seats for a flight (master map)
router.get('/flight/:flightId', verifyToken, async (req, res) => {
    try {
        const { flightId } = req.params;

        // Fetch existing assignments
        const [assignments] = await db.query(
            'SELECT sa.*, p.name as passenger_name FROM seat_assignments sa LEFT JOIN passengers p ON sa.passenger_id = p.id WHERE sa.flight_id = ?',
            [flightId]
        );

        res.json(assignments);
    } catch (error) {
        console.error('Error fetching seat assignments:', error);
        res.status(500).json({ message: 'Failed to fetch assignments' });
    }
});

// GET /api/seats/unassigned/:flightId - Get passengers who don't have a seat yet
router.get('/unassigned/:flightId', verifyToken, async (req, res) => {
    try {
        const { flightId } = req.params;

        // Find tickets for this flight where seat_number is null or not in seat_assignments
        const [unassigned] = await db.query(
            `SELECT t.id as ticket_id, p.id as passenger_id, p.name, t.class 
             FROM tickets t 
             JOIN passengers p ON t.passenger_id = p.id 
             WHERE t.flight_id = ? AND (t.seat_number IS NULL OR t.seat_number = '')`,
            [flightId]
        );

        res.json(unassigned);
    } catch (error) {
        console.error('Error fetching unassigned passengers:', error);
        res.status(500).json({ message: 'Failed to fetch unassigned passengers' });
    }
});

// POST /api/seats/assign - Assign a passenger to a seat
router.post('/assign', verifyToken, async (req, res) => {
    try {
        const { flightId, passengerId, seatNumber, classType } = req.body;
        const io = req.app.get('io');

        // Check if seat is already taken
        const [existing] = await db.query(
            'SELECT id FROM seat_assignments WHERE flight_id = ? AND seat_number = ?',
            [flightId, seatNumber]
        );

        if (existing.length > 0) {
            return res.status(400).json({ message: 'Seat already occupied' });
        }

        // Insert into seat_assignments
        await db.query(
            'INSERT INTO seat_assignments (flight_id, seat_number, passenger_id, class) VALUES (?, ?, ?, ?)',
            [flightId, seatNumber, passengerId, classType]
        );

        // Update ticket
        await db.query(
            'UPDATE tickets SET seat_number = ? WHERE flight_id = ? AND passenger_id = ?',
            [seatNumber, flightId, passengerId]
        );

        // Notify via Socket
        if (io) {
            io.emit('seat_assigned', { flightId, seatNumber, passengerId });
        }

        res.json({ success: true, message: 'Seat assigned successfully' });
    } catch (error) {
        console.error('Error assigning seat:', error);
        res.status(500).json({ message: 'Failed to assign seat' });
    }
});

// POST /api/seats/block - Block or release a seat
router.post('/block', verifyToken, async (req, res) => {
    try {
        const { flightId, seatNumber, action } = req.body; // action: 'block' or 'release'
        const io = req.app.get('io');

        if (action === 'block') {
            await db.query(
                'INSERT INTO seat_assignments (flight_id, seat_number, passenger_id, class) VALUES (?, ?, NULL, "Economy")',
                [flightId, seatNumber]
            );
        } else {
            await db.query(
                'DELETE FROM seat_assignments WHERE flight_id = ? AND seat_number = ? AND passenger_id IS NULL',
                [flightId, seatNumber]
            );
        }

        if (io) {
            io.emit('seat_status_changed', { flightId, seatNumber, status: action === 'block' ? 'blocked' : 'available' });
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Error blocking/releasing seat:', error);
        res.status(500).json({ message: 'Failed to update seat status' });
    }
});

module.exports = router;
