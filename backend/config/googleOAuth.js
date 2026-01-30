const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const db = require('./db');
require('dotenv').config();

/**
 * Google OAuth 2.0 Configuration
 * Allows users to login with their Gmail accounts
 */

const googleConfig = {
    clientID: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
    scope: ['profile', 'email']
};

/**
 * Check if Google OAuth is properly configured
 */
const isGoogleOAuthEnabled = () => {
    return !!(googleConfig.clientID && googleConfig.clientSecret);
};

/**
 * Initialize Google OAuth Strategy
 */
const initializeGoogleStrategy = () => {
    if (!isGoogleOAuthEnabled()) {
        console.warn('⚠️  Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env');
        return;
    }

    passport.use(new GoogleStrategy({
        clientID: googleConfig.clientID,
        clientSecret: googleConfig.clientSecret,
        callbackURL: googleConfig.callbackURL,
        passReqToCallback: true
    }, async (req, accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
            const displayName = profile.displayName || '';
            const firstName = profile.name?.givenName || displayName.split(' ')[0] || '';
            const lastName = profile.name?.familyName || displayName.split(' ').slice(1).join(' ') || '';
            const googleId = profile.id;
            const avatar = profile.photos && profile.photos[0] ? profile.photos[0].value : null;

            if (!email) {
                return done(new Error('No email found in Google profile'), null);
            }

            let user;
            console.log(`🔍 Attempting Google SSO for: ${email}`);

            // 1. Check existing users in systems
            // Priority: Users (Admin/Staff) > Cabin Crew > Passengers

            // Check Users table
            const [admins] = await db.query(
                'SELECT id, username, email, google_id, role, assigned_node_id FROM users WHERE email = ?',
                [email]
            );
            if (admins.length > 0) {
                user = admins[0];
                user.type = 'admin';
                console.log(`✅ User identified from users table: ${user.username}`);
                await db.query(
                    'UPDATE users SET google_id = ?, sso_provider = "google", avatar_url = COALESCE(avatar_url, ?), last_login = NOW() WHERE id = ?',
                    [googleId, avatar, user.id]
                );
            }

            // Check Cabin Crew table if not found
            if (!user) {
                const [crew] = await db.query(
                    'SELECT id, username, gmail as email, role FROM cabin_crew WHERE gmail = ?',
                    [email]
                );
                if (crew.length > 0) {
                    user = crew[0];
                    user.type = 'crew';
                    console.log(`✅ User identified as Crew: ${user.username}`);
                    await db.query(
                        'UPDATE cabin_crew SET google_id = ?, last_login = NOW() WHERE id = ?',
                        [googleId, user.id]
                    );
                }
            }

            // Check Passengers table if not found
            if (!user) {
                const [passengers] = await db.query(
                    'SELECT id, name, email FROM passengers WHERE email = ?',
                    [email]
                );
                if (passengers.length > 0) {
                    user = passengers[0];
                    user.username = user.name; // Map name to username for consistency
                    user.type = 'passenger';
                    user.role = 'Passenger';
                    console.log(`✅ User identified as Passenger: ${user.username}`);
                    await db.query(
                        'UPDATE passengers SET google_id = ?, last_login = NOW() WHERE id = ?',
                        [googleId, user.id]
                    );
                }
            }

            // 2. If user doesn't exist, create account automatically in 'users' table
            if (!user) {
                console.log(`🌱 Creating new user account for: ${email}`);
                const uniqueUsername = email.split('@')[0] + Math.floor(Math.random() * 1000);
                const [result] = await db.query(
                    'INSERT INTO users (username, email, password, google_id, sso_provider, avatar_url, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [uniqueUsername, email, 'SSO_USER_' + Math.random().toString(36), googleId, 'google', avatar, ''] // Empty role by default
                );

                const [newUser] = await db.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
                user = newUser[0];
                user.type = 'admin'; // Internal type for users table
            }

            // 3. Verify Role - Strict Role-Based Access Control
            // Check if user has any assigned roles
            let roles = [];

            if (user.type === 'admin') {
                // For admin/staff, check user_roles table
                const [userRoles] = await db.query(
                    'SELECT r.name FROM roles r JOIN user_roles ur ON r.id = ur.role_id WHERE ur.user_id = ?',
                    [user.id]
                );
                roles = userRoles.map(r => r.name);
            }

            // Fallback to legacy role column for all types if no roles in mapping table
            if (roles.length === 0 && user.role && user.role.length > 0) {
                roles = [user.role];
            }

            if (roles.length === 0) {
                console.warn(`⛔ Access Denied: User ${email} exists but has no assigned role.`);
                return done(null, false, { message: 'no_role_assigned' });
            }

            user.roles = roles;
            user.role = roles[0]; // Set primary role

            return done(null, user);
        } catch (error) {
            console.error('CRITICAL Google OAuth Error:', error);
            return done(error, null);
        }
    }));

    // Serialize user for session
    passport.serializeUser((user, done) => {
        done(null, { id: user.id, type: user.type || 'admin' });
    });

    // Deserialize user from session
    passport.deserializeUser(async (data, done) => {
        try {
            let user;
            if (data.type === 'crew') {
                const [rows] = await db.query('SELECT * FROM cabin_crew WHERE id = ?', [data.id]);
                user = rows[0];
            } else if (data.type === 'passenger') {
                const [rows] = await db.query('SELECT * FROM passengers WHERE id = ?', [data.id]);
                user = rows[0];
            } else {
                const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [data.id]);
                user = rows[0];
            }

            if (!user) return done(null, false);
            user.type = data.type;
            done(null, user);
        } catch (error) {
            done(error, null);
        }
    });

    console.log('✅ Google OAuth Strategy initialized successfully');
};

module.exports = {
    googleConfig,
    isGoogleOAuthEnabled,
    initializeGoogleStrategy,
    passport
};
