const axios = require('axios');

/**
 * Test SAML SSO Configuration
 * Verifies that SSO endpoints are accessible and configured
 */

const BASE_URL = 'http://localhost:5000';

async function testSsoConfiguration() {
    console.log('🔍 Testing SAML SSO Configuration...\n');

    try {
        // Test 1: Check SSO Status
        console.log('1️⃣  Checking SSO Status...');
        const statusResponse = await axios.get(`${BASE_URL}/api/auth/sso/status`);
        console.log('   Status:', statusResponse.data);

        if (statusResponse.data.enabled) {
            console.log('   ✅ SSO is ENABLED\n');
        } else {
            console.log('   ⚠️  SSO is DISABLED');
            console.log('   → Configure SAML_ENTRY_POINT and SAML_CERT in .env\n');
        }

        // Test 2: Check Metadata Endpoint
        console.log('2️⃣  Checking SAML Metadata Endpoint...');
        try {
            const metadataResponse = await axios.get(`${BASE_URL}/api/auth/saml/metadata`);
            if (metadataResponse.data.includes('EntityDescriptor')) {
                console.log('   ✅ Metadata endpoint is working');
                console.log('   → Metadata available at: http://localhost:5000/api/auth/saml/metadata\n');
            }
        } catch (metadataError) {
            if (metadataError.response?.status === 503) {
                console.log('   ⚠️  Metadata endpoint requires SSO configuration\n');
            } else {
                throw metadataError;
            }
        }

        // Test 3: Check Login Endpoint
        console.log('3️⃣  Checking SAML Login Endpoint...');
        try {
            await axios.get(`${BASE_URL}/api/auth/saml/login`, {
                maxRedirects: 0,
                validateStatus: (status) => status === 302 || status === 503
            });
            console.log('   ✅ Login endpoint is accessible\n');
        } catch (loginError) {
            if (loginError.response?.status === 503) {
                console.log('   ⚠️  Login endpoint requires SSO configuration\n');
            } else if (loginError.response?.status === 302) {
                console.log('   ✅ Login endpoint is accessible (redirects to IdP)\n');
            } else {
                throw loginError;
            }
        }

        // Summary
        console.log('📊 Summary:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        if (statusResponse.data.enabled) {
            console.log('✅ SAML SSO is fully configured and ready!');
            console.log('\nNext steps:');
            console.log('1. Open http://localhost:3000');
            console.log('2. Look for "Continue with Google SSO" button');
            console.log('3. Click it to test the SSO flow');
        } else {
            console.log('⚠️  SAML SSO is not yet configured');
            console.log('\nNext steps:');
            console.log('1. Follow SAML_SSO_SETUP_GUIDE.md');
            console.log('2. Configure Google Admin Console');
            console.log('3. Add SAML_ENTRY_POINT and SAML_CERT to .env');
            console.log('4. Restart backend server');
            console.log('5. Run this test again');
        }
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    } catch (error) {
        console.error('❌ Error testing SSO configuration:');
        if (error.code === 'ECONNREFUSED') {
            console.error('   → Backend server is not running');
            console.error('   → Start it with: cd backend && npm run dev');
        } else {
            console.error('   →', error.message);
        }
        process.exit(1);
    }
}

// Run tests
testSsoConfiguration();
