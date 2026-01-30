const db = require('./config/db');

async function migrateChatbotTables() {
    console.log('🚀 Starting chatbot booking tables migration...\n');

    try {
        // Create chatbot_bookings table
        console.log('Creating chatbot_bookings table...');
        await db.query(`
            CREATE TABLE IF NOT EXISTS chatbot_bookings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                booking_type ENUM('flight', 'transport', 'lounge') NOT NULL,
                booking_reference VARCHAR(50) UNIQUE NOT NULL,
                flight_id INT,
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
                INDEX idx_status (status),
                INDEX idx_created_at (created_at),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE SET NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ chatbot_bookings table created\n');

        // Create chatbot_issues table
        console.log('Creating chatbot_issues table...');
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
                INDEX idx_status (status),
                INDEX idx_priority (priority),
                INDEX idx_created_at (created_at),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ chatbot_issues table created\n');

        // Verify tables exist
        const [tables] = await db.query(`
            SELECT TABLE_NAME 
            FROM information_schema.TABLES 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME IN ('chatbot_bookings', 'chatbot_issues')
        `);

        console.log('📋 Verification:');
        tables.forEach(table => {
            console.log(`   ✓ ${table.TABLE_NAME}`);
        });

        console.log('\n✅ Migration completed successfully!');
        console.log('\n📊 Summary:');
        console.log('   • chatbot_bookings: Stores flight, transport, and lounge bookings');
        console.log('   • chatbot_issues: Stores user-reported issues and complaints');
        console.log('\n🎯 Your chatbot can now:');
        console.log('   ✈️  Book flights with seat preferences');
        console.log('   🚖 Book transport services (taxi, shuttle, rental)');
        console.log('   🛋️  Book lounge access');
        console.log('   📋 Track and manage bookings');
        console.log('   🎫 Report and track issues');
        console.log('\n💡 Try: "Book a flight" or "Report an issue" in the chatbot!');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        throw error;
    } finally {
        await db.end();
    }
}

// Run migration
migrateChatbotTables().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
