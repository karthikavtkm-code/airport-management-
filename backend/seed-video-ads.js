const mysql = require('mysql2/promise');
require('dotenv').config();

async function seedVideoAds() {
    let connection;

    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });

        console.log('✅ Connected to database');

        // Delete existing video ads to avoid duplicates
        await connection.query('DELETE FROM airport_ads WHERE ad_type = "Video"');
        console.log('🗑️  Cleared existing video ads');

        // Insert sample video advertisements with working URLs
        const videoAds = [
            {
                title: 'Emergency Response Training',
                ad_type: 'Video',
                content_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                display_location: 'All Terminals, Sidebar',
                duration_seconds: 15,
                priority: 5,
                status: 'Active'
            },
            {
                title: 'Explore Dubai - Premium Destinations',
                ad_type: 'Video',
                content_url: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-a-large-airport-at-sunset-32532-large.mp4',
                display_location: 'Terminal 1, All Gates',
                duration_seconds: 20,
                priority: 3,
                status: 'Active'
            },
            {
                title: 'Luxury Travel Experience',
                ad_type: 'Video',
                content_url: 'https://assets.mixkit.co/videos/preview/mixkit-plane-taking-off-at-sunset-4047-large.mp4',
                display_location: 'Terminal 2, Departure Hall',
                duration_seconds: 15,
                priority: 2,
                status: 'Active'
            },
            {
                title: 'Airport Services & Amenities',
                ad_type: 'Video',
                content_url: 'https://assets.mixkit.co/videos/preview/mixkit-airport-runway-at-night-2505-large.mp4',
                display_location: 'All Terminals',
                duration_seconds: 25,
                priority: 1,
                status: 'Active'
            }
        ];

        for (const ad of videoAds) {
            await connection.query(
                `INSERT INTO airport_ads 
                (title, ad_type, content_url, display_location, duration_seconds, priority, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    ad.title,
                    ad.ad_type,
                    ad.content_url,
                    ad.display_location,
                    ad.duration_seconds,
                    ad.priority,
                    ad.status
                ]
            );
            console.log(`✅ Added: ${ad.title}`);
        }

        console.log('\n🎬 Successfully seeded video advertisements!');
        console.log(`📊 Total video ads: ${videoAds.length}`);

    } catch (error) {
        console.error('❌ Error seeding video ads:', error);
        throw error;
    } finally {
        if (connection) {
            await connection.end();
            console.log('🔌 Database connection closed');
        }
    }
}

seedVideoAds();
