const passport = require('passport');
const SamlStrategy = require('passport-saml').Strategy;
const { samlConfig, isSamlEnabled } = require('../config/saml');
const db = require('../config/db');

/**
 * Initialize SAML Passport Strategy
 * Handles SAML authentication with Google Workspace or other IdPs
 */
const initializeSamlStrategy = () => {
    if (!isSamlEnabled()) {
        console.log('ℹ️  SAML SSO is not configured. Skipping strategy initialization.');
        return false;
    }

    passport.use(
        new SamlStrategy(
            {
                callbackUrl: samlConfig.callbackUrl,
                entryPoint: samlConfig.entryPoint,
                issuer: samlConfig.issuer,
                cert: samlConfig.cert,
                identifierFormat: samlConfig.identifierFormat,
                acceptedClockSkewMs: samlConfig.acceptedClockSkewMs,
                disableRequestedAuthnContext: samlConfig.disableRequestedAuthnContext,
                signatureAlgorithm: samlConfig.signatureAlgorithm,
                digestAlgorithm: samlConfig.digestAlgorithm,
            },
            async (profile, done) => {
                try {
                    // Extract user information from SAML response
                    const email = profile.email || profile.nameID;
                    const firstName = profile.firstName || profile.givenName || '';
                    const lastName = profile.lastName || profile.surname || '';
                    const displayName = profile.displayName || `${firstName} ${lastName}`.trim() || email;

                    if (!email) {
                        return done(new Error('Email not provided in SAML response'), null);
                    }

                    // Check if user exists in database
                    const [existingUsers] = await db.query(
                        'SELECT * FROM users WHERE email = ?',
                        [email]
                    );

                    let user;

                    if (existingUsers.length > 0) {
                        // User exists - update last login
                        user = existingUsers[0];

                        await db.query(
                            'UPDATE users SET last_login = NOW(), sso_provider = ? WHERE id = ?',
                            ['google_saml', user.id]
                        );
                    } else {
                        // Auto-provision new user from SSO
                        const username = email.split('@')[0]; // Use email prefix as username
                        const defaultRole = process.env.SSO_DEFAULT_ROLE || 'viewer'; // Default role for SSO users

                        const [result] = await db.query(
                            `INSERT INTO users (username, email, role, sso_provider, created_at) 
                             VALUES (?, ?, ?, ?, NOW())`,
                            [username, email, defaultRole, 'google_saml']
                        );

                        // Fetch the newly created user
                        const [newUsers] = await db.query(
                            'SELECT * FROM users WHERE id = ?',
                            [result.insertId]
                        );

                        user = newUsers[0];

                        console.log(`✅ Auto-provisioned new SSO user: ${email} (ID: ${user.id})`);
                    }

                    // Return user object with SSO metadata
                    return done(null, {
                        id: user.id,
                        username: user.username,
                        email: user.email,
                        role: user.role,
                        assigned_node_id: user.assigned_node_id,
                        sso_provider: 'google_saml',
                        displayName,
                        firstName,
                        lastName
                    });

                } catch (error) {
                    console.error('❌ SAML authentication error:', error);
                    return done(error, null);
                }
            }
        )
    );

    // Serialize user for session
    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    // Deserialize user from session
    passport.deserializeUser(async (id, done) => {
        try {
            const [users] = await db.query(
                'SELECT id, username, email, role, assigned_node_id FROM users WHERE id = ?',
                [id]
            );

            if (users.length === 0) {
                return done(new Error('User not found'), null);
            }

            done(null, users[0]);
        } catch (error) {
            done(error, null);
        }
    });

    console.log('✅ SAML SSO Strategy initialized successfully');
    return true;
};

module.exports = {
    initializeSamlStrategy,
    passport
};
