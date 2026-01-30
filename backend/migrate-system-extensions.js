const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });

        console.log('🚀 Starting System Extensions Migration...');

        // 1. Video Streams Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS video_streams (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                category ENUM('Runway', 'Gate', 'Security', 'Maintenance') NOT NULL,
                location VARCHAR(100),
                stream_url VARCHAR(255),
                status ENUM('Live', 'Offline', 'Connecting', 'Maintenance') DEFAULT 'Offline',
                health_score INT DEFAULT 100,
                last_ping TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                is_sensitive BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 2. Airport Ads Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS airport_ads (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(100) NOT NULL,
                ad_type ENUM('Video', 'Image', 'Text') NOT NULL,
                content_url TEXT,
                display_location VARCHAR(100), -- 'Gate 12', 'Main Terminal', 'Lounge'
                start_time DATETIME,
                end_time DATETIME,
                language VARCHAR(50) DEFAULT 'English',
                target_destination VARCHAR(100), -- Show specific ads for passengers going to certain places
                status ENUM('Active', 'Scheduled', 'Paused', 'Expired') DEFAULT 'Scheduled',
                priority INT DEFAULT 1, -- 1-10, for rotation logic
                last_displayed TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 3. System Action Logs (Monitoring)
        await connection.query(`
            CREATE TABLE IF NOT EXISTS system_action_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                action_type VARCHAR(100),
                command TEXT,
                payload JSON,
                status ENUM('Success', 'Failure', 'Warning') DEFAULT 'Success',
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Seed some initial data
        console.log('🌱 Seeding initial system data...');

        // Initial Streams
        await connection.query(`INSERT IGNORE INTO video_streams (name, category, location, status, stream_url) VALUES 
            ('Runway 09R Main', 'Runway', 'North Sector', 'Live', 'rtsp://internal/runway-09r'),
            ('Gate B12 Boarding', 'Gate', 'Terminal 1', 'Offline', 'rtsp://internal/gate-b12'),
            ('Security Checkpoint Alpha', 'Security', 'Main Entrance', 'Live', 'rtsp://internal/sec-alpha')
        `);

        // Initial Ads
        await connection.query(`INSERT IGNORE INTO airport_ads (title, ad_type, display_location, status, start_time, end_time) VALUES 
            ('Duty Free 20% Off', 'Image', 'Main Terminal', 'Active', NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY)),
            ('Elite Lounge Promo', 'Video', 'Lounge Area', 'Active', NOW(), DATE_ADD(NOW(), INTERVAL 1 DAY)),
            ('New Route to Tokyo', 'Text', 'Gates', 'Scheduled', DATE_ADD(NOW(), INTERVAL 1 HOUR), DATE_ADD(NOW(), INTERVAL 24 HOUR))
        `);

        console.log('✅ Migration completed successfully!');
        process.exit(0);
    } catch (e) {
        console.error('❌ Migration failed:', e);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

migrate();
