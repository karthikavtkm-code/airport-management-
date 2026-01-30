const db = require('../config/db');

/**
 * Log a system-level action for audit and monitoring
 * @param {Object} params 
 * @param {number} params.userId
 * @param {string} params.actionType
 * @param {string} params.command
 * @param {Object} params.payload
 * @param {string} params.status
 */
const logSystemAction = async ({ userId, actionType, command, payload, status = 'Success' }) => {
    try {
        await db.query(
            'INSERT INTO system_action_logs (user_id, action_type, command, payload, status) VALUES (?, ?, ?, ?, ?)',
            [userId, actionType, command, JSON.stringify(payload), status]
        );
        console.log(`[System Audit] ${actionType} by User ${userId || 'System'}: ${status}`);
    } catch (err) {
        console.error('Failed to log system action:', err);
    }
};

module.exports = { logSystemAction };
