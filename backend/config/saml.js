const fs = require('fs');
const path = require('path');
require('dotenv').config();

/**
 * SAML Configuration for SSO Integration
 * This configuration supports Google Workspace and other SAML 2.0 Identity Providers
 */

const samlConfig = {
    // Service Provider (SP) Configuration - Your Application
    callbackUrl: process.env.SAML_CALLBACK_URL || 'http://localhost:5000/api/auth/saml/callback',
    entryPoint: process.env.SAML_ENTRY_POINT || '', // IdP SSO URL from Google Admin
    issuer: process.env.SAML_ISSUER || 'airport-management-system', // SP Entity ID

    // Identity Provider (IdP) Configuration - Google Workspace
    cert: process.env.SAML_CERT || '', // X.509 certificate from Google (without headers/footers)

    // Advanced SAML Settings
    identifierFormat: 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress',
    acceptedClockSkewMs: -1,
    disableRequestedAuthnContext: true,

    // Attribute Mapping (Google Workspace default attributes)
    attributeMapping: {
        email: 'email',
        firstName: 'firstName',
        lastName: 'lastName',
        displayName: 'displayName'
    },

    // Security Settings
    signatureAlgorithm: 'sha256',
    digestAlgorithm: 'sha256',

    // Optional: Private key for signing requests (if required by IdP)
    // privateKey: fs.readFileSync(path.join(__dirname, '../certs/sp-private-key.pem'), 'utf-8'),

    // Optional: SP certificate (if required by IdP)
    // decryptionPvk: fs.readFileSync(path.join(__dirname, '../certs/sp-private-key.pem'), 'utf-8'),
    // privateCert: fs.readFileSync(path.join(__dirname, '../certs/sp-private-key.pem'), 'utf-8'),
};

/**
 * Validate SAML Configuration
 * Ensures all required fields are present
 */
const validateSamlConfig = () => {
    const errors = [];

    if (!samlConfig.entryPoint) {
        errors.push('SAML_ENTRY_POINT is not configured in .env');
    }

    if (!samlConfig.cert) {
        errors.push('SAML_CERT is not configured in .env');
    }

    if (errors.length > 0) {
        console.warn('⚠️  SAML SSO Configuration Warnings:');
        errors.forEach(err => console.warn(`   - ${err}`));
        console.warn('   SSO login will be disabled until configuration is complete.');
        return false;
    }

    return true;
};

module.exports = {
    samlConfig,
    validateSamlConfig,
    isSamlEnabled: () => validateSamlConfig()
};
