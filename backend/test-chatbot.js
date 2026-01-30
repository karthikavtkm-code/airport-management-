/**
 * Chatbot Testing Script
 * Tests the Role-Based Chatbot API endpoints with different user roles
 */

const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

// Test credentials for different roles
const TEST_USERS = {
    admin: { username: 'admin', password: 'admin123' },
    // Add other test users as needed
};

let authTokens = {};

// Helper function to login and get token
async function login(username, password) {
    try {
        const response = await axios.post(`${API_BASE}/auth/login`, {
            username,
            password
        });
        return response.data.token;
    } catch (error) {
        console.error(`❌ Login failed for ${username}:`, error.response?.data?.message || error.message);
        return null;
    }
}

// Helper function to send chatbot message
async function sendMessage(token, message, roleName) {
    try {
        const response = await axios.post(
            `${API_BASE}/chatbot/message`,
            { message },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log(`\n✅ [${roleName}] Query: "${message}"`);
        console.log(`Response:\n${response.data.response}\n`);
        return response.data;
    } catch (error) {
        console.log(`\n⛔ [${roleName}] Query: "${message}"`);
        console.log(`Error: ${error.response?.data?.response || error.message}\n`);
        return null;
    }
}

// Main test suite
async function runTests() {
    console.log('🚀 Starting Chatbot RBAC Tests...\n');
    console.log('='.repeat(60));

    // Login as admin
    console.log('\n📝 Logging in as Admin...');
    const adminToken = await login(TEST_USERS.admin.username, TEST_USERS.admin.password);

    if (!adminToken) {
        console.error('❌ Failed to get admin token. Exiting tests.');
        return;
    }

    console.log('✅ Admin login successful\n');
    console.log('='.repeat(60));

    // Test 1: Help command
    console.log('\n🧪 TEST 1: Help Command');
    await sendMessage(adminToken, 'help', 'Admin');

    // Test 2: Flight queries
    console.log('\n🧪 TEST 2: Flight Information');
    await sendMessage(adminToken, 'show me flight status', 'Admin');
    await sendMessage(adminToken, 'delayed flights', 'Admin');
    await sendMessage(adminToken, 'flights today', 'Admin');

    // Test 3: Statistics
    console.log('\n🧪 TEST 3: Airport Statistics');
    await sendMessage(adminToken, 'airport statistics', 'Admin');

    // Test 4: Security (Admin should have access)
    console.log('\n🧪 TEST 4: Security Information (Admin Access)');
    await sendMessage(adminToken, 'security status', 'Admin');

    // Test 5: Gates
    console.log('\n🧪 TEST 5: Gate Information');
    await sendMessage(adminToken, 'gate status', 'Admin');

    // Test 6: Baggage
    console.log('\n🧪 TEST 6: Baggage Tracking');
    await sendMessage(adminToken, 'baggage status', 'Admin');

    // Test 7: Aircraft
    console.log('\n🧪 TEST 7: Aircraft Fleet');
    await sendMessage(adminToken, 'show aircraft', 'Admin');

    // Test 8: Users (Admin only)
    console.log('\n🧪 TEST 8: User Management (Admin Only)');
    await sendMessage(adminToken, 'show users', 'Admin');

    // Test 9: Transport
    console.log('\n🧪 TEST 9: Transport Services');
    await sendMessage(adminToken, 'transport options', 'Admin');

    // Test 10: Lounge
    console.log('\n🧪 TEST 10: Lounge Information');
    await sendMessage(adminToken, 'lounge info', 'Admin');

    // Test 11: Default response
    console.log('\n🧪 TEST 11: Default Response');
    await sendMessage(adminToken, 'hello', 'Admin');

    console.log('\n' + '='.repeat(60));
    console.log('✅ All tests completed!\n');
    console.log('📝 Note: To test other roles, add their credentials to TEST_USERS');
    console.log('   and create additional test cases with restricted permissions.\n');
}

// Run the tests
runTests().catch(error => {
    console.error('❌ Test suite failed:', error);
    process.exit(1);
});
