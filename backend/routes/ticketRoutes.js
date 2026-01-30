const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const { verifyToken } = require('../middleware/auth');

// GET /api/tickets/download/:refId
router.get('/download/:refId', verifyToken, ticketController.downloadTicket);

module.exports = router;
