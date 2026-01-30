const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

exports.login = async (req, res) => {
    const { username, password, email, rememberMe } = req.body;

    try {
        // Support login with username or email
        const identifier = username || email;
        const [users] = await db.query(
            'SELECT * FROM users WHERE username = ? OR email = ?',
            [identifier, identifier]
        );
        if (users.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

        // Fetch Roles and aggregated Permissions (Multi-role support)
        const [roleRows] = await db.query(`
            SELECT r.name, r.id 
            FROM roles r
            JOIN user_roles ur ON r.id = ur.role_id
            WHERE ur.user_id = ?
        `, [user.id]);

        let roles = roleRows.map(r => r.name);

        // If no roles found in join table, fallback to the legacy role column
        if (roles.length === 0 && user.role) {
            const [fallbackRole] = await db.query('SELECT id, name FROM roles WHERE name = ?', [user.role]);
            if (fallbackRole.length > 0) {
                roles = [fallbackRole[0].name];
                roleRows.push(fallbackRole[0]);
            }
        }

        // Generate access token (24h)
        const primaryRole = roles[0] || user.role;
        const token = jwt.sign(
            { id: user.id, username: user.username, role: primaryRole, assigned_node_id: user.assigned_node_id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Generate refresh token (30 days) if rememberMe is enabled
        let refreshToken = null;
        if (rememberMe) {
            refreshToken = jwt.sign(
                { id: user.id, username: user.username, type: 'refresh' },
                process.env.JWT_SECRET,
                { expiresIn: '30d' }
            );
        }

        // STRICT ROLE CHECK: Deny access if no role is assigned
        if (roles.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        let permissionsSet = new Set();
        for (const role of roleRows) {
            const [permRows] = await db.query(`
                SELECT p.name 
                FROM permissions p
                JOIN role_permissions rp ON p.id = rp.permission_id
                WHERE rp.role_id = ? AND rp.allowed = true
            `, [role.id]);
            permRows.forEach(p => permissionsSet.add(p.name));
        }
        const permissions = Array.from(permissionsSet);

        res.json({
            token,
            refreshToken,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: roles[0] || user.role, // Primary role for legacy UI compatibility
                roles: roles,                // Full multi-role list
                assigned_node_id: user.assigned_node_id,
                permissions: permissions
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Quick login with email only (for returning users)
exports.quickLogin = async (req, res) => {
    const { email } = req.body;
    const refreshToken = req.headers['x-refresh-token'];

    try {
        if (!refreshToken) {
            return res.status(401).json({ message: 'Refresh token required' });
        }

        // Verify refresh token
        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
        if (decoded.type !== 'refresh') {
            return res.status(401).json({ message: 'Invalid token type' });
        }

        // Get user by email
        const [users] = await db.query('SELECT * FROM users WHERE email = ? AND id = ?', [email, decoded.id]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'User not found' });
        }

        const user = users[0];

        // Generate new access token
        const primaryRole = roles[0] || user.role;
        const token = jwt.sign(
            { id: user.id, username: user.username, role: primaryRole, assigned_node_id: user.assigned_node_id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Fetch Roles and aggregated Permissions (Multi-role support)
        const [roleRows] = await db.query(`
            SELECT r.name, r.id 
            FROM roles r
            JOIN user_roles ur ON r.id = ur.role_id
            WHERE ur.user_id = ?
        `, [user.id]);

        let roles = roleRows.map(r => r.name);
        if (roles.length === 0 && user.role) {
            const [fallbackRole] = await db.query('SELECT id, name FROM roles WHERE name = ?', [user.role]);
            if (fallbackRole.length > 0) {
                roles = [fallbackRole[0].name];
                roleRows.push(fallbackRole[0]);
            }
        }

        // STRICT ROLE CHECK
        if (roles.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        let permissionsSet = new Set();
        for (const role of roleRows) {
            const [permRows] = await db.query(`
                SELECT p.name 
                FROM permissions p
                JOIN role_permissions rp ON p.id = rp.permission_id
                WHERE rp.role_id = ? AND rp.allowed = true
            `, [role.id]);
            permRows.forEach(p => permissionsSet.add(p.name));
        }
        const permissions = Array.from(permissionsSet);

        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: roles[0] || user.role,
                roles: roles,
                assigned_node_id: user.assigned_node_id,
                permissions: permissions
            }
        });
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Refresh token expired. Please login again.' });
        }
        res.status(500).json({ message: error.message });
    }
};

exports.register = async (req, res) => {
    const { username, password, role, assigned_node_id } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query(
            'INSERT INTO users (username, password, role, assigned_node_id) VALUES (?, ?, ?, ?)',
            [username, hashedPassword, role, assigned_node_id || null]
        );
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMe = async (req, res) => {
    try {
        if (req.user.type === 'crew') {
            const [rows] = await db.query('SELECT id, name, username, gmail, role FROM cabin_crew WHERE id = ?', [req.user.id]);
            if (rows.length === 0) return res.status(404).json({ message: 'Crew member not found' });
            return res.json({ ...rows[0], type: 'crew' });
        }

        const [users] = await db.query('SELECT id, username, email, role, assigned_node_id, sso_provider FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) return res.status(404).json({ message: 'User not found' });
        const user = users[0];

        // Fetch Roles and aggregated Permissions (Multi-role support)
        const [roleRows] = await db.query(`
            SELECT r.name, r.id 
            FROM roles r
            JOIN user_roles ur ON r.id = ur.role_id
            WHERE ur.user_id = ?
        `, [user.id]);

        let rolesNameArray = roleRows.map(r => r.name);
        if (rolesNameArray.length === 0 && user.role) {
            const [fallbackRole] = await db.query('SELECT id, name FROM roles WHERE name = ?', [user.role]);
            if (fallbackRole.length > 0) {
                rolesNameArray = [fallbackRole[0].name];
                roleRows.push(fallbackRole[0]);
            }
        }

        if (rolesNameArray.length === 0) {
            return res.status(401).json({ message: 'No role assigned' });
        }

        let permissionsSet = new Set();
        for (const role of roleRows) {
            const [permRows] = await db.query(`
                SELECT p.name 
                FROM permissions p
                JOIN role_permissions rp ON p.id = rp.permission_id
                WHERE rp.role_id = ? AND rp.allowed = true
            `, [role.id]);
            permRows.forEach(p => permissionsSet.add(p.name));
        }

        res.json({
            ...user,
            type: 'admin',
            roles: rolesNameArray,
            permissions: Array.from(permissionsSet)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * SAML SSO Callback Handler
 * Processes the SAML response from IdP and generates JWT token
 */
exports.samlCallback = async (req, res) => {
    try {
        if (!req.user) {
            return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=sso_failed`);
        }

        // Generate JWT token for SSO user
        const token = jwt.sign(
            {
                id: req.user.id,
                username: req.user.username,
                role: req.user.role,
                assigned_node_id: req.user.assigned_node_id,
                sso_provider: req.user.sso_provider
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Generate refresh token for SSO users (30 days)
        const refreshToken = jwt.sign(
            { id: req.user.id, username: req.user.username, type: 'refresh' },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        // Redirect to frontend with tokens
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        res.redirect(`${frontendUrl}/auth/callback?token=${token}&refreshToken=${refreshToken}`);

    } catch (error) {
        console.error('SAML callback error:', error);
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        res.redirect(`${frontendUrl}/login?error=sso_error`);
    }
};

/**
 * Get SSO Status
 * Returns whether SSO providers are enabled and configured
 */
exports.getSsoStatus = (req, res) => {
    const { isSamlEnabled } = require('../config/saml');
    const { isGoogleOAuthEnabled } = require('../config/googleOAuth');

    res.json({
        // SAML SSO (Enterprise)
        samlEnabled: isSamlEnabled(),
        samlProvider: 'Google Workspace',
        samlLoginUrl: '/api/auth/saml/login',

        // Google OAuth (Gmail login)
        googleEnabled: isGoogleOAuthEnabled(),
        googleLoginUrl: '/api/auth/google',

        // Legacy support - enabled if any SSO method is available
        enabled: isSamlEnabled() || isGoogleOAuthEnabled()
    });
};

/**
 * Google OAuth Callback Handler
 * Processes the OAuth response from Google and generates JWT token
 */
exports.googleCallback = async (req, res) => {
    try {
        if (!req.user) {
            return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=google_auth_failed`);
        }

        // Generate JWT token for Google OAuth user
        const primaryRole = req.user.role || (req.user.roles && req.user.roles[0]);
        const token = jwt.sign(
            {
                id: req.user.id,
                username: req.user.username,
                role: primaryRole,
                type: req.user.type || 'admin',
                assigned_node_id: req.user.assigned_node_id,
                sso_provider: 'google'
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Generate refresh token (30 days)
        const refreshToken = jwt.sign(
            { id: req.user.id, username: req.user.username, type: 'refresh' },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        // Redirect to frontend with tokens
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        res.redirect(`${frontendUrl}/auth/callback?token=${token}&refreshToken=${refreshToken}`);

    } catch (error) {
        console.error('Google OAuth callback error:', error);
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        res.redirect(`${frontendUrl}/login?error=google_auth_error`);
    }
};
