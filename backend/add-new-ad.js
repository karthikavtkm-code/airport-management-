const mysql = require('mysql2/promise');
require('dotenv').config();

async function addNewAd() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT || 3306
        });

        const newAd = {
            title: 'For Bigger Blazes - Cinematic Experience',
            ad_type: 'Video',
            content_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            display_location: 'Sidebar, All Terminals', // Targeting sidebar and general display
            duration_seconds: 15,
            priority: 10, // High priority to show up first/frequently
            status: 'Active'
        };

        const [result] = await connection.query(
            `INSERT INTO airport_ads 
            (title, ad_type, content_url, display_location, duration_seconds, priority, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
            [
                newAd.title,
                newAd.ad_type,
                newAd.content_url,
                newAd.display_location,
                newAd.duration_seconds,
                newAd.priority,
                newAd.status
            ]
        );

        console.log(`✅ Successfully added new video ad: "${newAd.title}" (ID: ${result.insertId})`);

    } catch (error) {
        console.error('❌ Error adding ad:', error);
    } finally {
        if (connection) await connection.end();
    }
}

addNewAd();
