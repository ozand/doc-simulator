require('dotenv').config();

const API_BASE = 'http://localhost:3000/api';

// Test utility functions
async function testEndpoint(name, testFn) {
  console.log(`\n🧪 Testing: ${name}`);
  try {
    const result = await testFn();
    console.log(`✅ ${name}: PASSED`);
    return { success: true, result };
  } catch (error) {
    console.log(`❌ ${name}: FAILED - ${error.message}`);
    return { success: false, error: error.message };
  }
}

// HTTP request helper
async function makeRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });
  
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text}`);
  }
  
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  } else {
    return response.text();
  }
}

// Test cases
const tests = [
  // Health check
  testEndpoint('Health Check', async () => {
    const result = await makeRequest(`${API_BASE}/health`);
    if (result.status !== 'ok') throw new Error('Health check failed');
    if (!result.database.connected) throw new Error('Database not connected');
    return result;
  }),

  // Session API - valid token
  testEndpoint('Session API - Valid Token', async () => {
    const token = `test_${Date.now()}`;
    const result = await makeRequest(`${API_BASE}/session?token=${token}`);
    if (!result.token) throw new Error('No token in response');
    if (!result.scenario_title) throw new Error('No scenario title');
    return result;
  }),

  // Session API - empty token
  testEndpoint('Session API - Empty Token', async () => {
    const response = await fetch(`${API_BASE}/session?token=`);
    if (response.status !== 400) throw new Error('Should return 400');
    const result = await response.json();
    if (result.error !== 'Token is required') throw new Error('Wrong error message');
    return result;
  }),

  // Session API - no token
  testEndpoint('Session API - No Token Parameter', async () => {
    const response = await fetch(`${API_BASE}/session`);
    if (response.status !== 400) throw new Error('Should return 400');
    const result = await response.json();
    if (result.error !== 'Token is required') throw new Error('Wrong error message');
    return result;
  }),

  // Chat API - missing token
  testEndpoint('Chat API - Missing Token', async () => {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'test' }]
      })
    });
    if (response.status !== 400) throw new Error('Should return 400');
    const text = await response.text();
    if (!text.includes('Token is required')) throw new Error('Wrong error message');
    return text;
  }),

  // Chat API - invalid token
  testEndpoint('Chat API - Invalid Token', async () => {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'test' }],
        token: 'nonexistent_token'
      })
    });
    if (response.status !== 404) throw new Error('Should return 404');
    const text = await response.text();
    if (!text.includes('Invalid session')) throw new Error('Wrong error message');
    return text;
  })
];

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting API Tests...\n');
  
  const results = await Promise.all(tests);
  
  const passed = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  console.log(`\n📊 Test Results:`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${((passed / results.length) * 100).toFixed(1)}%`);
  
  if (failed > 0) {
    console.log('\n❌ Failed Tests:');
    results.forEach((result, index) => {
      if (!result.success) {
        console.log(`  - ${result.error}`);
      }
    });
  }
  
  return failed === 0;
}

// Run if called directly
if (require.main === module) {
  runAllTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Test runner failed:', error);
      process.exit(1);
    });
}

module.exports = { runAllTests };