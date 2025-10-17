const crypto = require('crypto');

function generateToken() {
  // Generate a random 32-byte token and convert to hex
  const token = crypto.randomBytes(32).toString('hex');
  console.log('Generated token:');
  console.log(token);
  console.log('\nAccess URL:');
  console.log(`http://localhost:3000/s/${token}`);
  return token;
}

// Run if called directly
if (require.main === module) {
  generateToken();
}

module.exports = { generateToken };