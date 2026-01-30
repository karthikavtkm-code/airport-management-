const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');
const { getChatHistory, clearChatHistory } = require('../utils/chatHistory');
const { verifyToken } = require('../middleware/auth');

// Chatbot endpoint
// It is protected by verifyToken to ensure we know the user's role
router.post('/message', verifyToken, chatbotController.processMessage);

// Chat history endpoints
router.get('/history', verifyToken, getChatHistory);
router.delete('/history', verifyToken, clearChatHistory);

module.exports = router;
