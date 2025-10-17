require('dotenv').config();
const { sql } = require('@vercel/postgres');

async function testMessageStorage() {
  console.log('🧪 Testing Message Storage in Database...\n');
  
  try {
    const testToken = 'db_test_token';
    
    // 1. Get session ID
    console.log('1️⃣ Getting session ID...');
    const sessionResult = await sql`SELECT id FROM sessions WHERE token = ${testToken}`;
    if (sessionResult.rows.length === 0) {
      throw new Error('Session not found');
    }
    const sessionId = sessionResult.rows[0].id;
    console.log(`✅ Session ID: ${sessionId}`);
    
    // 2. Check initial message count
    console.log('\n2️⃣ Checking initial message count...');
    const initialMessages = await sql`SELECT COUNT(*) as count FROM messages WHERE session_id = ${sessionId}`;
    console.log(`✅ Initial messages: ${initialMessages.rows[0].count}`);
    
    // 3. Add test messages
    console.log('\n3️⃣ Adding test messages...');
    await sql`INSERT INTO messages (session_id, role, content, created_at) VALUES (${sessionId}, 'user', 'Здравствуйте, у меня головная боль', NOW())`;
    await sql`INSERT INTO messages (session_id, role, content, created_at) VALUES (${sessionId}, 'assistant', 'Здравствуйте! Расскажите подробнее о вашей головной боли', NOW())`;
    await sql`INSERT INTO messages (session_id, role, content, created_at) VALUES (${sessionId}, 'user', 'Боль в лобной области, усиливается к вечеру', NOW())`;
    console.log('✅ Added 3 test messages');
    
    // 4. Verify messages were saved
    console.log('\n4️⃣ Verifying messages were saved...');
    const messagesResult = await sql`SELECT * FROM messages WHERE session_id = ${sessionId} ORDER BY created_at ASC`;
    console.log(`✅ Total messages: ${messagesResult.rows.length}`);
    
    messagesResult.rows.forEach((msg, index) => {
      console.log(`   ${index + 1}. [${msg.role}] ${msg.content.substring(0, 50)}...`);
    });
    
    // 5. Test message retrieval for API
    console.log('\n5️⃣ Testing message retrieval format...');
    const apiMessages = messagesResult.rows.map(msg => ({
      id: msg.id,
      role: msg.role,
      content: msg.content,
      created_at: msg.created_at
    }));
    
    console.log('✅ Messages formatted for API:');
    apiMessages.forEach((msg, index) => {
      console.log(`   ${index + 1}. Role: ${msg.role}, Content length: ${msg.content.length}`);
    });
    
    // 6. Cleanup test messages
    console.log('\n6️⃣ Cleaning up test messages...');
    await sql`DELETE FROM messages WHERE session_id = ${sessionId} AND role IN ('user', 'assistant')`;
    const finalCount = await sql`SELECT COUNT(*) as count FROM messages WHERE session_id = ${sessionId}`;
    console.log(`✅ Remaining messages: ${finalCount.rows[0].count}`);
    
    console.log('\n🎉 Message storage test completed successfully!');
    return true;
    
  } catch (error) {
    console.error('\n❌ Message storage test failed:', error.message);
    return false;
  }
}

// Run if called directly
if (require.main === module) {
  testMessageStorage()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Test runner failed:', error);
      process.exit(1);
    });
}

module.exports = { testMessageStorage };