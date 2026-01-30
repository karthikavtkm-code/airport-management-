const db = require('../config/db');

// Create chat_history table if it doesn't exist
const initChatHistory = async () => {
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS chat_history (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                user_role VARCHAR(50),
                message TEXT NOT NULL,
                response TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_user_id (user_id),
                INDEX idx_created_at (created_at)
            )
        `);
        console.log('✅ Chat history table initialized');
    } catch (error) {
        console.error('❌ Failed to initialize chat history table:', error);
    }
};

// Initialize on module load
initChatHistory();

// Log chat interaction
const logChatHistory = async (userId, userRole, message, response) => {
    try {
        await db.query(
            'INSERT INTO chat_history (user_id, user_role, message, response) VALUES (?, ?, ?, ?)',
            [userId, userRole, message, response]
        );
    } catch (error) {
        console.error('Failed to log chat history:', error);
    }
};

// Get user chat history
exports.getChatHistory = async (req, res) => {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 50;

    try {
        const [rows] = await db.query(
            `SELECT message, response, created_at 
             FROM chat_history 
             WHERE user_id = ? 
             ORDER BY created_at DESC 
             LIMIT ?`,
            [userId, limit]
        );

        res.json({ history: rows.reverse() }); // Return in chronological order
    } catch (error) {
        console.error('[Chat History Error]', error);
        res.status(500).json({ message: 'Failed to retrieve chat history' });
    }
};

// Clear user chat history
exports.clearChatHistory = async (req, res) => {
    const userId = req.user.id;

    try {
        await db.query('DELETE FROM chat_history WHERE user_id = ?', [userId]);
        res.json({ message: 'Chat history cleared successfully' });
    } catch (error) {
        console.error('[Clear History Error]', error);
        res.status(500).json({ message: 'Failed to clear chat history' });
    }
};

// Export for use in chatbotController
module.exports.logChatHistory = logChatHistory;
