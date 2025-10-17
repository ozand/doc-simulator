require('dotenv').config();
const axios = require('axios');

// Test configuration
const CHUTES_API_URL = process.env.CHUTES_API_URL || 'https://llm.chutes.ai/';
const CHUTES_API_KEY = process.env.CHUTES_API_KEY;
const CHUTES_MODEL = process.env.CHUTES_MODEL || 'deepseek-ai/DeepSeek-V3.1';

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: []
};

// Helper function to run a test
async function runTest(testName, testFn) {
  testResults.total++;
  console.log(`\n🧪 Testing: ${testName}`);
  
  try {
    await testFn();
    console.log(`✅ ${testName}: PASSED`);
    testResults.passed++;
    testResults.details.push({ name: testName, status: 'PASSED' });
  } catch (error) {
    console.log(`❌ ${testName}: FAILED`);
    console.log(`   Error: ${error.message}`);
    testResults.failed++;
    testResults.details.push({ name: testName, status: 'FAILED', error: error.message });
  }
}

// Test 1: Environment Variables Validation
async function testEnvironmentVariables() {
  if (!CHUTES_API_KEY) {
    throw new Error('CHUTES_API_KEY is missing');
  }
  
  if (!CHUTES_API_URL) {
    throw new Error('CHUTES_API_URL is missing');
  }
  
  if (!CHUTES_MODEL) {
    throw new Error('CHUTES_MODEL is missing');
  }
  
  console.log(`   API URL: ${CHUTES_API_URL}`);
  console.log(`   Model: ${CHUTES_MODEL}`);
  console.log(`   API Key: ${CHUTES_API_KEY.substring(0, 10)}...`);
}

// Test 2: Basic API Connectivity
async function testBasicConnectivity() {
  const response = await axios.post(
    `${CHUTES_API_URL}v1/chat/completions`,
    {
      model: CHUTES_MODEL,
      messages: [
        {
          role: 'user',
          content: 'Hello! Please respond with "Connection successful"'
        }
      ],
      stream: false,
      max_tokens: 50,
      temperature: 0.1
    },
    {
      headers: {
        'Authorization': `Bearer ${CHUTES_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    }
  );
  
  if (response.status !== 200) {
    throw new Error(`Unexpected status code: ${response.status}`);
  }
  
  if (!response.data.choices || response.data.choices.length === 0) {
    throw new Error('No choices in response');
  }
  
  const content = response.data.choices[0].message?.content;
  if (!content) {
    throw new Error('No content in response message');
  }
  
  console.log(`   Response: ${content.substring(0, 100)}...`);
}

// Test 3: Streaming API Test
async function testStreamingAPI() {
  const response = await axios.post(
    `${CHUTES_API_URL}v1/chat/completions`,
    {
      model: CHUTES_MODEL,
      messages: [
        {
          role: 'user',
          content: 'Count from 1 to 5, one number per line.'
        }
      ],
      stream: true,
      max_tokens: 100,
      temperature: 0.1
    },
    {
      headers: {
        'Authorization': `Bearer ${CHUTES_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 15000,
      responseType: 'stream'
    }
  );
  
  if (response.status !== 200) {
    throw new Error(`Unexpected status code: ${response.status}`);
  }
  
  let streamData = '';
  let chunkCount = 0;
  
  return new Promise((resolve, reject) => {
    response.data.on('data', (chunk) => {
      streamData += chunk.toString();
      chunkCount++;
      
      // Look for SSE format
      const lines = chunk.toString().split('\n');
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.substring(6);
          if (data === '[DONE]') {
            response.data.destroy();
            resolve();
            return;
          }
        }
      }
    });
    
    response.data.on('end', () => {
      if (chunkCount === 0) {
        reject(new Error('No streaming chunks received'));
      } else {
        console.log(`   Received ${chunkCount} streaming chunks`);
        resolve();
      }
    });
    
    response.data.on('error', (error) => {
      reject(new Error(`Stream error: ${error.message}`));
    });
    
    // Timeout after 10 seconds
    setTimeout(() => {
      response.data.destroy();
      reject(new Error('Streaming timeout'));
    }, 10000);
  });
}

// Test 4: Error Handling Test
async function testErrorHandling() {
  try {
    await axios.post(
      `${CHUTES_API_URL}v1/chat/completions`,
      {
        model: 'invalid-model-name',
        messages: [
          {
            role: 'user',
            content: 'This should fail'
          }
        ],
        max_tokens: 50
      },
      {
        headers: {
          'Authorization': `Bearer ${CHUTES_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 5000
      }
    );
    
    throw new Error('Expected error but request succeeded');
  } catch (error) {
    if (error.response && (error.response.status === 400 || error.response.status === 404)) {
      console.log(`   Correctly received error status: ${error.response.status}`);
      return;
    }
    throw error;
  }
}

// Test 5: Medical Context Test
async function testMedicalContext() {
  const response = await axios.post(
    `${CHUTES_API_URL}v1/chat/completions`,
    {
      model: CHUTES_MODEL,
      messages: [
        {
          role: 'system',
          content: 'Вы - врач. Ведите диалог с пациентом профессионально и заботливо.'
        },
        {
          role: 'user',
          content: 'У меня болит голова. Что мне делать?'
        }
      ],
      max_tokens: 200,
      temperature: 0.7
    },
    {
      headers: {
        'Authorization': `Bearer ${CHUTES_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    }
  );
  
  if (response.status !== 200) {
    throw new Error(`Unexpected status code: ${response.status}`);
  }
  
  const content = response.data.choices[0].message?.content;
  if (!content) {
    throw new Error('No content in response');
  }
  
  // Check if response contains medical advice (in Russian)
  if (!content.toLowerCase().includes('голов') && !content.toLowerCase().includes('боль')) {
    console.log(`   Warning: Response may not be medically relevant`);
  }
  
  console.log(`   Medical response: ${content.substring(0, 150)}...`);
}

// Main test execution
async function runAllTests() {
  console.log('🚀 Starting Chutes AI Integration Tests...\n');
  
  await runTest('Environment Variables Validation', testEnvironmentVariables);
  await runTest('Basic API Connectivity', testBasicConnectivity);
  await runTest('Streaming API Test', testStreamingAPI);
  await runTest('Error Handling Test', testErrorHandling);
  await runTest('Medical Context Test', testMedicalContext);
  
  // Print results
  console.log('\n📊 Test Results:');
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`📈 Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);
  
  if (testResults.failed > 0) {
    console.log('\n❌ Failed Tests:');
    testResults.details
      .filter(test => test.status === 'FAILED')
      .forEach(test => {
        console.log(`   - ${test.name}: ${test.error}`);
      });
  }
  
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Run tests
runAllTests().catch(error => {
  console.error('Test execution failed:', error);
  process.exit(1);
});