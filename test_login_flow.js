const axios = require('./frontend/node_modules/axios');
const instance = axios.default || axios;

async function testLogin() {
  console.log('--- Testing Login ---');
  try {
    const res = await instance.post('http://localhost:3001/api/auth/login', {
      email: 'admin@example.com',
      password: 'Admin123'
    });
    console.log('Login Status:', res.status);
    console.log('Cookies:', res.headers['set-cookie']);
    console.log('✅ Login Successful!');
  } catch (err) {
    console.error('❌ Login Failed:', err.response?.status, JSON.stringify(err.response?.data) || err.message);
  }
}

testLogin();
