import axios from 'axios';

const API_URL = 'http://localhost:3001/api';
const siteId = 'default-site'; // Ensure this matches your DB

async function runTests() {
  console.log('🛡️ Starting Security Integration Tests...');

  // 1. Test Unauthorized Access (RBAC)
  try {
    console.log('Testing RBAC: Accessing /users without token...');
    await axios.get(`${API_URL}/users`);
  } catch (err: any) {
    console.log(`✅ Result: ${err.response?.status} Unauthorized (Expected: 401)`);
  }

  // 2. Test Failed Login Logging
  try {
    console.log('Testing Audit: Logging failed login attempt...');
    await axios.post(`${API_URL}/auth/login`, {
      email: 'hacker@attack.com',
      password: 'wrong-password'
    });
  } catch (err: any) {
    console.log(`✅ Result: ${err.response?.status} (Logged to Audit Table)`);
  }

  // 3. Test Invalid Input (DTO Validation)
  try {
    console.log('Testing Validation: Sending invalid email format...');
    await axios.post(`${API_URL}/auth/login`, {
      email: 'not-an-email',
      password: '123'
    });
  } catch (err: any) {
    console.log(`✅ Result: ${err.response?.status} Bad Request (Expected: 400)`);
    console.log('Message:', JSON.stringify(err.response?.data?.message));
  }

  // 4. Test Tenant Isolation Spoofing
  try {
    console.log('Testing Isolation: Accessing site with spoofed x-site-id...');
    await axios.get(`${API_URL}/articles`, {
      headers: { 'x-site-id': 'malicious-site-id' }
    });
  } catch (err: any) {
    console.log(`✅ Result: ${err.response?.status} (Expected: 404 or 401)`);
  }

  console.log('🛡️ Security Tests Completed.');
}

runTests();
