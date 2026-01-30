const express = require('express');
const router = express.Router();
const loungeController = require('../controllers/loungeController');
const { verifyToken } = require('../middleware/auth');

// GET /api/lounges
router.get('s', loungeController.getAllLounges); // For /api/lounges (if prefixed with /api/lounge)
// Actually better to handle the exact path

router.get('/', loungeController.getAllLounges);
router.post('/confirm', verifyToken, loungeController.confirmBooking);
router.get('/reservations', verifyToken, loungeController.getReservations);

module.exports = router;
