const PDFDocument = require('pdfkit');
const db = require('../config/db');

exports.downloadTicket = async (req, res) => {
    try {
        const { refId } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        // Fetch booking details
        const [rows] = await db.query(`
            SELECT b.*, 
                   COALESCE(b.passenger_name, u.name) as passenger_name, 
                   u.name as user_name,
                   f.flight_no, f.route, f.departure_time, f.arrival_time, f.aircraft, f.gate
            FROM chatbot_bookings b
            LEFT JOIN users u ON b.user_id = u.id
            LEFT JOIN flights f ON b.flight_id = f.id
            WHERE b.booking_reference = ?
        `, [refId]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        const booking = rows[0];

        // RBAC: Passenger can only download their own, Admin can download all
        if (userRole !== 'admin' && userRole !== 'Super Admin' && booking.user_id !== userId) {
            return res.status(403).json({ message: 'Unauthorized to download this ticket' });
        }

        // Create PDF
        const doc = new PDFDocument({ margin: 50 });
        const filename = `Ticket_${refId}.pdf`;

        res.setHeader('Content-disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-type', 'application/pdf');

        doc.pipe(res);

        // Header - Airport Branding
        doc.rect(0, 0, 612, 100).fill('#1e3a8a');
        doc.fillColor('#ffffff')
            .fontSize(25)
            .text('AeroLink | Official Boarding Pass', 50, 35);

        doc.fontSize(10)
            .text('Premium Airport Management System', 50, 65);

        // Main Content Area
        let y = 130;

        // Ticket Box
        doc.rect(50, y, 512, 350).stroke('#e2e8f0');

        // Info Columns
        doc.fillColor('#1e293b').fontSize(12).font('Helvetica-Bold');

        // Passenger Info
        doc.text('PASSENGER NAME', 70, y + 20);
        doc.font('Helvetica').text(booking.passenger_name || 'Valued Guest', 70, y + 40);

        doc.font('Helvetica-Bold').text('BOOKING REFERENCE', 350, y + 20);
        doc.font('Helvetica').text(booking.booking_reference, 350, y + 40);

        // Journey Detail
        y += 80;
        doc.rect(70, y, 472, 1).fill('#f1f5f9');

        y += 20;
        doc.fillColor('#1e3a8a').fontSize(14).font('Helvetica-Bold');

        if (booking.booking_type === 'flight') {
            doc.text('FLIGHT DETAILS', 70, y);

            y += 30;
            doc.fillColor('#1e293b').fontSize(12);
            doc.font('Helvetica-Bold').text('FLIGHT NO', 70, y);
            doc.font('Helvetica').text(booking.flight_no || 'TBD', 70, y + 15);

            doc.font('Helvetica-Bold').text('ROUTE', 200, y);
            doc.font('Helvetica').text(booking.route || 'Unknown Route', 200, y + 15);

            doc.font('Helvetica-Bold').text('GATE', 450, y);
            doc.font('Helvetica').text(booking.gate || 'TBD', 450, y + 15);

            y += 50;
            doc.font('Helvetica-Bold').text('DEPARTURE', 70, y);
            doc.font('Helvetica').text(booking.departure_time ? new Date(booking.departure_time).toLocaleString() : 'Check Board', 70, y + 15);

            doc.font('Helvetica-Bold').text('CLASS / SEAT', 350, y);
            doc.font('Helvetica').text(`${booking.travel_class || 'Economy'} - ${booking.seat_preference || 'Auto'}`, 350, y + 15);

        } else if (booking.booking_type === 'lounge') {
            doc.text('LOUNGE ACCESS', 70, y);
            y += 30;
            doc.fillColor('#1e293b').fontSize(12);
            doc.font('Helvetica-Bold').text('SERVICE', 70, y);
            doc.font('Helvetica').text(booking.special_requests || 'Airport Lounge', 70, y + 15);

            doc.font('Helvetica-Bold').text('DATE & TIME', 350, y);
            doc.font('Helvetica').text(`${booking.booking_date} @ ${booking.booking_time}`, 350, y + 15);
        } else {
            doc.text('SERVICE CONFIRMATION', 70, y);
            y += 30;
            doc.fillColor('#1e293b').fontSize(12);
            doc.font('Helvetica-Bold').text('TYPE', 70, y);
            doc.font('Helvetica').text(booking.booking_type.toUpperCase(), 70, y + 15);

            doc.font('Helvetica-Bold').text('DESTINATION', 200, y);
            doc.font('Helvetica').text(booking.destination || 'N/A', 200, y + 15);
        }

        // Footer in Box
        y = 430;
        doc.fontSize(10).fillColor('#64748b').font('Helvetica');
        doc.text('Status: ', 70, y);
        doc.fillColor('#166534').font('Helvetica-Bold').text('CONFIRMED', 110, y);

        doc.fillColor('#64748b').font('Helvetica').text(`Generated on: ${new Date().toLocaleString()}`, 350, y);

        // QR Code Placeholder Area
        doc.rect(450, 380, 80, 80).stroke('#e2e8f0');
        doc.fontSize(8).text('SCAN FOR GATE', 457, 465);

        // Term & Conditions
        doc.fillColor('#94a3b8').fontSize(8);
        doc.text('Please arrive at the gate at least 45 minutes before departure. Gates close 15 minutes prior to scheduled departure. Have a pleasant journey with AeroLink.', 50, 520, { align: 'center', width: 512 });

        doc.end();

    } catch (error) {
        console.error('PDF Generation Error:', error);
        res.status(500).json({ message: 'Failed to generate ticket' });
    }
};
