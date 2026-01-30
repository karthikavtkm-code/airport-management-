const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');
const { passport: samlPassport } = require('../middleware/samlAuth');
const { isSamlEnabled } = require('../config/saml');
const { passport: googlePassport, isGoogleOAuthEnabled } = require('../config/googleOAuth');

// Standard authentication routes
router.post('/login', authController.login);
router.post('/quick-login', authController.quickLogin);
router.post('/register', authController.register);
router.get('/me', verifyToken, authController.getMe);

// SSO Status - Returns all available SSO providers
router.get('/sso/status', authController.getSsoStatus);

// ==========================================
// Google OAuth 2.0 Routes (Gmail Login)
// ==========================================

// Initiate Google OAuth flow
router.get('/google', (req, res, next) => {
    if (!isGoogleOAuthEnabled()) {
        return res.status(503).json({
            message: 'Google OAuth is not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.'
        });
    }
    googlePassport.authenticate('google', {
        scope: ['profile', 'email'],
        prompt: 'select_account' // Always show account selection
    })(req, res, next);
});

// Google OAuth callback
router.get('/google/callback', (req, res, next) => {
    if (!isGoogleOAuthEnabled()) {
        return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=google_not_configured`);
    }

    googlePassport.authenticate('google', { session: false }, (err, user, info) => {
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

        if (err) {
            console.error('Passport auth error:', err);
            return res.redirect(`${frontendUrl}/login?error=google_auth_error`);
        }

        if (!user) {
            // Check for specific error message from info
            const errorMsg = info && info.message ? info.message : 'google_auth_failed';
            return res.redirect(`${frontendUrl}/login?error=${errorMsg}`);
        }

        // Successfully authenticated, now log them in
        req.user = user;
        authController.googleCallback(req, res);
    })(req, res, next);
});

// ==========================================
// SAML SSO Routes (Enterprise/Workspace)
// ==========================================

// SAML Login - Initiates SSO flow
router.get('/saml/login', (req, res, next) => {
    if (!isSamlEnabled()) {
        return res.status(503).json({
            message: 'SAML SSO is not configured. Please contact your administrator.'
        });
    }
    samlPassport.authenticate('saml', { failureRedirect: '/login', failureFlash: true })(req, res, next);
});

// SAML Callback - Handles response from IdP
router.post('/saml/callback',
    samlPassport.authenticate('saml', { failureRedirect: '/login' }),
    authController.samlCallback
);

// SAML Metadata - For IdP configuration
router.get('/saml/metadata', (req, res) => {
    if (!isSamlEnabled()) {
        return res.status(503).send('SAML SSO is not configured');
    }

    const SamlStrategy = require('passport-saml').Strategy;
    const { samlConfig } = require('../config/saml');

    const strategy = new SamlStrategy(samlConfig, () => { });

    strategy.generateServiceProviderMetadata((err, metadata) => {
        if (err) {
            return res.status(500).send('Error generating metadata');
        }
        res.type('application/xml');
        res.send(metadata);
    });
});

module.exports = router;
