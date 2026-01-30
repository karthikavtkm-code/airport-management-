const db = require('../config/db');

// In-memory conversation state storage (for production, use Redis)
const conversationStates = new Map();

// Conversation state timeout (15 minutes)
const STATE_TIMEOUT = 15 * 60 * 1000;

/**
 * Get or create conversation state for a user
 */
const getConversationState = (userId) => {
    // Handle null or undefined userId
    if (!userId) {
        return {
            intent: null,
            step: 0,
            data: {},
            lastActivity: Date.now()
        };
    }

    if (!conversationStates.has(userId)) {
        conversationStates.set(userId, {
            intent: null,
            step: 0,
            data: {},
            lastActivity: Date.now()
        });
    }

    const state = conversationStates.get(userId);

    // Check if state has expired
    if (Date.now() - state.lastActivity > STATE_TIMEOUT) {
        resetConversationState(userId);
        return conversationStates.get(userId);
    }

    state.lastActivity = Date.now();
    return state;
};

/**
 * Update conversation state
 */
const updateConversationState = (userId, updates) => {
    // Handle null or undefined userId
    if (!userId) {
        return {
            intent: null,
            step: 0,
            data: {},
            lastActivity: Date.now()
        };
    }

    const state = getConversationState(userId);
    Object.assign(state, updates);
    state.lastActivity = Date.now();
    conversationStates.set(userId, state);
    return state;
};

/**
 * Reset conversation state
 */
const resetConversationState = (userId) => {
    // Handle null or undefined userId
    if (!userId) {
        return;
    }

    conversationStates.set(userId, {
        intent: null,
        step: 0,
        data: {},
        lastActivity: Date.now()
    });
};

/**
 * Clear expired states (cleanup job)
 */
const clearExpiredStates = () => {
    const now = Date.now();
    for (const [userId, state] of conversationStates.entries()) {
        if (now - state.lastActivity > STATE_TIMEOUT) {
            conversationStates.delete(userId);
        }
    }
};

// Run cleanup every 5 minutes
setInterval(clearExpiredStates, 5 * 60 * 1000);

/**
 * Intent detection - determines what action the user wants to perform
 */
const detectIntent = (message) => {
    const lowMsg = message.toLowerCase();

    // Video Streaming intents
    if (lowMsg.match(/stream|video|feed|camera|live.*runway|live.*gate/i)) {
        if (lowMsg.match(/start|show|open|play/i)) return 'START_STREAM';
        if (lowMsg.match(/stop|close|hide|end/i)) return 'STOP_STREAM';
        if (lowMsg.match(/status|health|check/i)) return 'STREAM_STATUS';
        return 'STREAM_INFO';
    }

    // Ads Management intents
    if (lowMsg.match(/ad|advert|display|screen|promotion/i)) {
        if (lowMsg.match(/schedule|set|program/i)) return 'SCHEDULE_AD';
        if (lowMsg.match(/pause|stop|halt/i)) return 'PAUSE_ADS';
        if (lowMsg.match(/resume|start|enable/i)) return 'RESUME_ADS';
        if (lowMsg.match(/emergency|override|urgent/i)) return 'EMERGENCY_OVERRIDE_ADS';
        return 'AD_MANAGEMENT';
    }

    // Check booking status BEFORE booking intents (more specific match first)
    if (lowMsg.match(/show|view|list|check|see|display/i) && lowMsg.match(/my.*booking|booking.*status|reservation/i)) {
        return 'CHECK_BOOKING';
    }

    // Booking intents (create new bookings)
    if (lowMsg.match(/book|reserve|schedule|make.*reservation/i)) {
        if (lowMsg.includes('flight')) return 'BOOK_FLIGHT';
        if (lowMsg.includes('transport') || lowMsg.includes('taxi') || lowMsg.includes('shuttle')) return 'BOOK_TRANSPORT';
        if (lowMsg.includes('lounge')) return 'BOOK_LOUNGE';
        return 'BOOK_FLIGHT'; // Default to flight booking
    }

    // Cancellation intents
    if (lowMsg.match(/cancel|delete.*booking|remove.*reservation/i)) {
        return 'CANCEL_BOOKING';
    }

    // Modification intents
    if (lowMsg.match(/change|modify|update.*booking/i)) {
        return 'MODIFY_BOOKING';
    }

    // Report issues
    if (lowMsg.match(/report|issue|problem|complaint/i)) {
        return 'REPORT_ISSUE';
    }

    // Request assistance
    if (lowMsg.match(/help.*with|need.*assistance|support/i)) {
        return 'REQUEST_ASSISTANCE';
    }

    // Information queries (default - no action)
    return 'INFO_QUERY';
};

/**
 * Create booking tables if they don't exist
 */
const initBookingTables = async () => {
    try {
        // Chatbot bookings table
        await db.query(`
            CREATE TABLE IF NOT EXISTS chatbot_bookings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                booking_type ENUM('flight', 'transport', 'lounge') NOT NULL,
                booking_reference VARCHAR(50) UNIQUE NOT NULL,
                flight_id INT,
                passenger_name VARCHAR(150),
                travel_class ENUM('Economy', 'Business', 'First'),
                origin VARCHAR(100),
                destination VARCHAR(100),
                booking_date DATE,
                booking_time TIME,
                passengers INT DEFAULT 1,
                seat_preference VARCHAR(50),
                special_requests TEXT,
                status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
                total_amount DECIMAL(10, 2),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_user_id (user_id),
                INDEX idx_booking_ref (booking_reference),
                INDEX idx_status (status)
            )
        `);

        // Migration: Add columns if they don't exist
        try {
            await db.query("ALTER TABLE chatbot_bookings ADD COLUMN passenger_name VARCHAR(150) AFTER flight_id");
        } catch (e) { /* ignore if already exists */ }
        try {
            await db.query("ALTER TABLE chatbot_bookings ADD COLUMN travel_class ENUM('Economy', 'Business', 'First') AFTER passenger_name");
        } catch (e) { /* ignore if already exists */ }

        // Chatbot issues/reports table
        await db.query(`
            CREATE TABLE IF NOT EXISTS chatbot_issues (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                issue_type VARCHAR(100),
                description TEXT NOT NULL,
                priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
                status ENUM('open', 'in_progress', 'resolved', 'closed') DEFAULT 'open',
                assigned_to INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                resolved_at TIMESTAMP NULL,
                INDEX idx_user_id (user_id),
                INDEX idx_status (status)
            )
        `);

        console.log('✅ Chatbot booking tables initialized');
    } catch (error) {
        console.error('❌ Failed to initialize booking tables:', error);
    }
};

// Initialize tables on module load
initBookingTables();

module.exports = {
    getConversationState,
    updateConversationState,
    resetConversationState,
    detectIntent
};
