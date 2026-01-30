const db = require('./config/db');

/**
 * Database Migration: Add SSO Support Fields
 * Adds columns to users table for SAML SSO integration
 */

async function migrateSsoFields() {
    console.log('🔄 Starting SSO fields migration...');

    try {
        // Add sso_provider column
        await db.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS sso_provider VARCHAR(50) DEFAULT NULL
            COMMENT 'SSO provider (e.g., google_saml, azure_saml)'
        `);
        console.log('✅ Added sso_provider column');

        // Add last_login column
        await db.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS last_login DATETIME DEFAULT NULL
            COMMENT 'Last successful login timestamp'
        `);
        console.log('✅ Added last_login column');

        // Add created_at column if not exists
        await db.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            COMMENT 'Account creation timestamp'
        `);
        console.log('✅ Added created_at column');

        // Make password nullable for SSO users
        await db.query(`
            ALTER TABLE users 
            MODIFY COLUMN password VARCHAR(255) NULL
            COMMENT 'Hashed password (NULL for SSO-only users)'
        `);
        console.log('✅ Made password column nullable for SSO users');

        // Add index on email for faster SSO lookups
        await db.query(`
            CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)
        `);
        console.log('✅ Added index on email column');

        // Add index on sso_provider
        await db.query(`
            CREATE INDEX IF NOT EXISTS idx_users_sso_provider ON users(sso_provider)
        `);
        console.log('✅ Added index on sso_provider column');

        console.log('\n✅ SSO fields migration completed successfully!');
        console.log('\nNew columns added:');
        console.log('  - sso_provider: Tracks SSO authentication provider');
        console.log('  - last_login: Records last successful login');
        console.log('  - created_at: Account creation timestamp');
        console.log('\nPassword field is now nullable for SSO-only users.');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        throw error;
    } finally {
        await db.end();
    }
}

// Run migration
migrateSsoFields();
