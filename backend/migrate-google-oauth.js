const db = require('./config/db');

/**
 * Database Migration: Add Google OAuth Support Fields
 * Adds columns to users table for Google OAuth integration
 */

async function migrateGoogleOAuthFields() {
    console.log('🔄 Starting Google OAuth fields migration...');

    try {
        // Add google_id column
        try {
            await db.query(`
                ALTER TABLE users 
                ADD COLUMN google_id VARCHAR(255) DEFAULT NULL
                COMMENT 'Google OAuth unique user ID'
            `);
            console.log('✅ Added google_id column');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️  google_id column already exists');
            } else {
                throw err;
            }
        }

        // Add avatar_url column
        try {
            await db.query(`
                ALTER TABLE users 
                ADD COLUMN avatar_url VARCHAR(500) DEFAULT NULL
                COMMENT 'User profile picture URL from OAuth provider'
            `);
            console.log('✅ Added avatar_url column');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️  avatar_url column already exists');
            } else {
                throw err;
            }
        }

        // Ensure sso_provider column exists
        try {
            await db.query(`
                ALTER TABLE users 
                ADD COLUMN sso_provider VARCHAR(50) DEFAULT NULL
                COMMENT 'SSO provider (e.g., google, azure, okta)'
            `);
            console.log('✅ Added sso_provider column');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️  sso_provider column already exists');
            } else {
                throw err;
            }
        }

        // Ensure last_login column exists
        try {
            await db.query(`
                ALTER TABLE users 
                ADD COLUMN last_login DATETIME DEFAULT NULL
                COMMENT 'Last successful login timestamp'
            `);
            console.log('✅ Added last_login column');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️  last_login column already exists');
            } else {
                throw err;
            }
        }

        // Make password nullable for OAuth users
        await db.query(`
            ALTER TABLE users 
            MODIFY COLUMN password VARCHAR(255) NULL
            COMMENT 'Hashed password (NULL for OAuth-only users)'
        `);
        console.log('✅ Made password column nullable for OAuth users');

        // Add index on google_id for faster lookups
        try {
            await db.query(`
                CREATE INDEX idx_users_google_id ON users(google_id)
            `);
            console.log('✅ Added index on google_id column');
        } catch (err) {
            if (err.code === 'ER_DUP_KEYNAME') {
                console.log('ℹ️  Index on google_id already exists');
            } else {
                throw err;
            }
        }

        console.log('\n✅ Google OAuth fields migration completed successfully!');
        console.log('\nColumns ensured:');
        console.log('  - google_id: Stores Google OAuth user ID');
        console.log('  - avatar_url: Stores user profile picture URL');
        console.log('  - sso_provider: Tracks authentication provider');
        console.log('  - last_login: Records last successful login');
        console.log('\nPassword field is now nullable for OAuth-only users.');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        throw error;
    } finally {
        await db.end();
    }
}

// Run migration
migrateGoogleOAuthFields();
