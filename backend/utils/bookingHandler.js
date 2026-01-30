const db = require('../config/db');
const { getCache, setCache, delCache } = require('./redis');

/**
 * Generate unique booking reference
 */
const generateBookingReference = (type) => {
    const prefix = {
        'flight': 'FL',
        'transport': 'TR',
        'lounge': 'LG'
    }[type] || 'BK';

    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
};

/**
 * Book a flight
 */
const bookFlight = async (userId, bookingData, io) => {
    const {
        flightId,
        passengerName,
        travelClass = 'Economy',
        bookingDate,
        passengers = 1,
        seatPreference,
        specialRequests
    } = bookingData;

    try {
        const [flights] = await db.query(
            'SELECT * FROM flights WHERE id = ?',
            [flightId]
        );

        if (flights.length === 0) {
            return { success: false, message: '❌ Flight not found.' };
        }

        const flight = flights[0];
        const [origin, destination] = flight.route ? flight.route.split(' → ') : ['TBD', 'TBD'];
        const bookingRef = generateBookingReference('flight');

        const basePrice = travelClass === 'First' ? 1200 : (travelClass === 'Business' ? 650 : 350);
        const totalAmount = basePrice * passengers;

        await db.query(`
            INSERT INTO chatbot_bookings 
            (user_id, booking_type, booking_reference, flight_id, passenger_name, travel_class, 
             origin, destination, booking_date, passengers, seat_preference, special_requests, 
             status, total_amount)
            VALUES (?, 'flight', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)
        `, [
            userId, bookingRef, flightId, passengerName, travelClass,
            origin, destination, bookingDate, passengers, seatPreference, specialRequests,
            totalAmount
        ]);

        const result = {
            success: true,
            bookingRef,
            flight_no: flight.flight_no,
            route: flight.route,
            passengerName,
            travelClass,
            totalAmount,
            redirectUrl: '/passenger-portal',
            message: `🎫 **Ticket Confirmed!**\n\n👤 **Passenger**: ${passengerName}\n✈️ **Flight**: ${flight.flight_no}\n📍 **Route**: ${flight.route}\n💺 **Class**: ${travelClass}\n🪑 **Seat**: ${seatPreference || 'Auto'}\n💰 **Total**: $${totalAmount}\n\n*Reference: ${bookingRef}*`
        };

        if (io) {
            io.emit('user_booking_update', { userId, action: 'created', booking: result });
            io.emit('resource_updated_tickets');
        }

        return result;
    } catch (error) {
        console.error(error);
        return { success: false, message: '❌ Error processing flight booking.' };
    }
};

/**
 * Book transport service
 */
const bookTransport = async (userId, bookingData, io) => {
    const {
        transportType,
        pickupLocation,
        destination,
        bookingDate,
        bookingTime,
        passengers = 1
    } = bookingData;

    try {
        const bookingRef = generateBookingReference('transport');
        const prices = { 'taxi': 45, 'shuttle': 15, 'bus': 10, 'metro': 5 };
        const totalAmount = (prices[transportType.toLowerCase()] || 20) * passengers;

        await db.query(`
            INSERT INTO chatbot_bookings 
            (user_id, booking_type, booking_reference, origin, destination, 
             booking_date, booking_time, passengers, status, total_amount, special_requests)
            VALUES (?, 'transport', ?, ?, ?, ?, ?, ?, 'confirmed', ?, ?)
        `, [userId, bookingRef, pickupLocation, destination, bookingDate, bookingTime, passengers, totalAmount, transportType]);

        const result = {
            success: true,
            bookingRef,
            transportType,
            totalAmount,
            redirectUrl: '/transport-status',
            message: `🚖 **Transport Reserved!**\n\n🚐 **Type**: ${transportType.toUpperCase()}\n📍 **Pickup**: ${pickupLocation}\n🎯 **Drop**: ${destination}\n⏰ **Time**: ${bookingTime}\n💰 **Cost**: $${totalAmount}\n\n*Reference: ${bookingRef}*`
        };

        if (io) {
            io.emit('user_booking_update', { userId, action: 'created', booking: result });
            io.emit('resource_updated_transport-services');
        }

        return result;
    } catch (error) {
        console.error(error);
        return { success: false, message: '❌ Error booking transport.' };
    }
};

/**
 * Book lounge access
 */
const bookLounge = async (userId, bookingData, io) => {
    const {
        loungeType,
        bookingDate,
        bookingTime,
        passengers = 1,
        duration = 3
    } = bookingData;

    try {
        const bookingRef = generateBookingReference('lounge');
        const basePrice = loungeType.toLowerCase().includes('premium') ? 75 : (loungeType.toLowerCase().includes('international') ? 55 : 35);
        const totalAmount = basePrice * passengers;

        await db.query(`
            INSERT INTO chatbot_bookings 
            (user_id, booking_type, booking_reference, booking_date, booking_time, 
             passengers, status, total_amount, special_requests)
            VALUES (?, 'lounge', ?, ?, ?, ?, 'confirmed', ?, ?)
        `, [userId, bookingRef, bookingDate, bookingTime, passengers, totalAmount, `${loungeType} Lounge`]);

        // Update counts
        await db.query(`UPDATE lounge SET occupancy = occupancy + ? WHERE name LIKE ?`, [passengers, `%${loungeType}%`]);

        const result = {
            success: true,
            bookingRef,
            loungeType,
            totalAmount,
            redirectUrl: '/lounge-services',
            message: `🛋️ **Lounge Access Confirmed!**\n\n🏢 **Lounge**: ${loungeType}\n👥 **Guests**: ${passengers}\n📅 **Date**: ${bookingDate}\n⏰ **Arrival**: ${bookingTime}\n💰 **Total**: $${totalAmount}\n\nEnjoy your stay! *Ref: ${bookingRef}*`
        };

        if (io) {
            io.emit('user_booking_update', { userId, action: 'created', booking: result });
            io.emit('resource_updated_lounge');
        }

        return result;
    } catch (error) {
        console.error(error);
        return { success: false, message: '❌ Error booking lounge.' };
    }
};

/**
 * Get user bookings
 */
const getUserBookings = async (userId) => {
    try {
        const cacheKey = `bookings:user:${userId}`;
        const cachedBookings = await getCache(cacheKey);
        if (cachedBookings) return cachedBookings;

        const [bookings] = await db.query(`
            SELECT b.*, f.flight_no, f.route, f.departure_time
            FROM chatbot_bookings b
            LEFT JOIN flights f ON b.flight_id = f.id
            WHERE b.user_id = ? AND b.status != 'cancelled'
            ORDER BY b.created_at DESC
            LIMIT 10
        `, [userId]);

        await setCache(cacheKey, bookings, 300); // 5 mins cache
        return bookings;
    } catch (error) {
        console.error('[Get Bookings Error]', error);
        return [];
    }
};

/**
 * Cancel booking
 */
const cancelBooking = async (userId, bookingRef, io) => {
    try {
        const [result] = await db.query(`
            UPDATE chatbot_bookings 
            SET status = 'cancelled', updated_at = NOW()
            WHERE booking_reference = ? AND user_id = ?
        `, [bookingRef, userId]);

        if (result.affectedRows === 0) {
            return {
                success: false,
                message: '❌ Booking not found or already cancelled.'
            };
        }

        // Invalidate user booking cache
        await delCache(`bookings:user:${userId}`);

        // Emit Socket Event
        if (io) {
            io.emit('user_booking_update', { userId, action: 'cancelled', bookingRef });
        }

        return {
            success: true,
            message: `✅ Booking ${bookingRef} has been cancelled successfully.\n\n💰 Refund will be processed within 5-7 business days.`
        };

    } catch (error) {
        console.error('[Cancel Booking Error]', error);
        return {
            success: false,
            message: '❌ Failed to cancel booking. Please contact support.'
        };
    }
};

/**
 * Report an issue
 */
const reportIssue = async (userId, issueData) => {
    const { issueType, description, priority = 'medium' } = issueData;

    try {
        const [result] = await db.query(`
            INSERT INTO chatbot_issues 
            (user_id, issue_type, description, priority, status)
            VALUES (?, ?, ?, ?, 'open')
        `, [userId, issueType, description, priority]);

        const issueId = result.insertId;

        return {
            success: true,
            issueId,
            message: `✅ **Issue Reported**\n\n🎫 Issue ID: #${issueId}\n📝 Type: ${issueType}\n⚡ Priority: ${priority.toUpperCase()}\n\nOur support team will contact you within 24 hours.\n\nThank you for your patience!`
        };

    } catch (error) {
        console.error('[Report Issue Error]', error);
        return {
            success: false,
            message: '❌ Failed to report issue. Please try again.'
        };
    }
};

module.exports = {
    bookFlight,
    bookTransport,
    bookLounge,
    getUserBookings,
    cancelBooking,
    reportIssue,
    generateBookingReference
};
