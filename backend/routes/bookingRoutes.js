const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');
const { getUserBookings } = require('../utils/bookingHandler');
const db = require('../config/db');

// GET /api/bookings/my - Get logged-in user's bookings
router.get('/my', verifyToken, async (req, res) => {
    try {
        const bookings = await getUserBookings(req.user.id);
        res.json(bookings);
    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.status(500).json({ message: 'Failed to fetch bookings' });
    }
});

// POST /api/bookings - Make a new manual booking
router.post('/', verifyToken, async (req, res) => {
    try {
        const io = req.app.get('io');
        const { bookingType, ...bookingData } = req.body;
        const { bookFlight, bookTransport, bookLounge } = require('../utils/bookingHandler');

        let result;
        if (bookingType === 'flight') {
            result = await bookFlight(req.user.id, bookingData, io);
        } else if (bookingType === 'transport') {
            result = await bookTransport(req.user.id, bookingData, io);
        } else if (bookingType === 'lounge') {
            result = await bookLounge(req.user.id, bookingData, io);
        } else {
            return res.status(400).json({ message: 'Invalid booking type' });
        }

        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        console.error('Error making booking:', error);
        res.status(500).json({ message: 'Failed to process booking' });
    }
});

// GET /api/bookings/type/:type - Get all bookings of a specific type (Admin/Staff only)
router.get('/type/:type', verifyToken, checkPermission('Passengers', 'View'), async (req, res) => {
    try {
        const { type } = req.params;
        const { getCache, setCache } = require('../utils/redis');
        const cacheKey = `bookings:type:${type}`;

        const cachedBookings = await getCache(cacheKey);
        if (cachedBookings) return res.json(cachedBookings);

        const [rows] = await db.query(
            `SELECT b.*, 
                    COALESCE(b.passenger_name, u.name) as passenger_name, 
                    u.email as passenger_email 
             FROM chatbot_bookings b 
             LEFT JOIN users u ON b.user_id = u.id 
             WHERE b.booking_type = ? 
             ORDER BY b.created_at DESC LIMIT 50`,
            [type]
        );

        await setCache(cacheKey, rows, 300); // 5 mins cache
        res.json(rows);
    } catch (error) {
        console.error('Error fetching bookings by type:', error);
        res.status(500).json({ message: 'Failed to fetch bookings' });
    }
});

module.exports = router;
