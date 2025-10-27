// Test the auth module directly
const path = require('path');

// Add the src directory to the module path
process.env.NODE_PATH = path.join(__dirname, '..', 'src');
require('module')._initPaths();

async function testAuthModule() {
  try {
    console.log('Testing auth module...');
    
    // Import the auth module
    const { loginUser } = require('../src/lib/auth');
    
    console.log('Auth module imported successfully');
    
    // Test login
    console.log('Testing login...');
    const result = await loginUser('kuadamn@gmail.com', 'admin123');
    
    console.log('Login result:', result);
    
  } catch (error) {
    console.error('❌ Auth module test failed:', error);
  }
}

testAuthModule();


