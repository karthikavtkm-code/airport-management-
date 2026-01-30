const mysql = require('mysql2/promise');
require('dotenv').config();

async function seedSidebarVideoAds() {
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

        // Add sidebar-specific video advertisements
        const sidebarAds = [
            {
                title: 'Premium Lounge Access',
                ad_type: 'Video',
                content_url: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-a-large-airport-at-sunset-32532-large.mp4',
                display_location: 'sidebar',
                duration_seconds: 15,
                priority: 2,
                status: 'Active'
            },
            {
                title: 'Duty-Free Shopping',
                ad_type: 'Video',
                content_url: 'https://assets.mixkit.co/videos/preview/mixkit-plane-taking-off-at-sunset-4047-large.mp4',
                display_location: 'sidebar',
                duration_seconds: 12,
                priority: 1,
                status: 'Active'
            }
        ];

        for (const ad of sidebarAds) {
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
            console.log(`✅ Added sidebar ad: ${ad.title}`);
        }

        console.log('\n📺 Successfully seeded sidebar video advertisements!');
        console.log(`📊 Total sidebar ads: ${sidebarAds.length}`);

    } catch (error) {
        console.error('❌ Error seeding sidebar ads:', error);
        throw error;
    } finally {
        if (connection) {
            await connection.end();
            console.log('🔌 Database connection closed');
        }
    }
}

seedSidebarVideoAds();
