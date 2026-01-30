/**
 * Utility to emit socket events globally from any controller or route.
 * @param {Object} req - Express request object (must contain req.app.get('io'))
 * @param {string} event - Event name (e.g., 'data_updated', 'flight_changed')
 * @param {Object} data - Payload to send
 */
const emitUpdate = (req, event, data) => {
    const io = req.app.get('io');
    if (io) {
        console.log(`[Socket] Emitting ${event}:`, data);
        io.emit(event, data);
    } else {
        console.warn('[Socket] IO instance not found on app');
    }
};

module.exports = { emitUpdate };
