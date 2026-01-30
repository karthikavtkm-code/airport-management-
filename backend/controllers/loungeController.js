const db = require('../config/db');
const { bookLounge } = require('../utils/bookingHandler');

// GET /api/lounges - Fetch live lounge data
exports.getAllLounges = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM lounge');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching lounges:', error);
        res.status(500).json({ message: 'Failed to fetch lounge data' });
    }
};

// POST /api/lounge/confirm - Confirm booking & update occupancy
exports.confirmBooking = async (req, res) => {
    try {
        const userId = req.user ? req.user.id : null;
        if (!userId) return res.status(401).json({ message: 'Authentication required' });

        const io = req.app.get('io');
        const bookingData = req.body; // Should contain loungeId, bookingDate, bookingTime, passengers

        const result = await bookLounge(userId, bookingData, io);

        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        console.error('Error confirming lounge booking:', error);
        res.status(500).json({ message: 'Failed to confirm booking' });
    }
};

// GET /api/lounge/reservations - Fetch recent reservations
exports.getReservations = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT lr.*, l.name as lounge_name, l.terminal, u.name as username 
            FROM lounge_reservations lr
            JOIN lounge l ON lr.lounge_id = l.id
            LEFT JOIN users u ON lr.user_id = u.id
            ORDER BY lr.created_at DESC
            LIMIT 50
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching reservations:', error);
        res.status(500).json({ message: 'Failed to fetch reservations' });
    }
};
