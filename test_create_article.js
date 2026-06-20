const axios = require('./frontend/node_modules/axios');
const instance = axios.default || axios;
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'super-secret-key-for-local-dev';
const API_URL = 'http://localhost:3001/api';

async function testCreateArticle() {
  const token = jwt.sign({
    email: 'admin@example.com',
    sub: 'e5e4258f-8d42-4592-9a64-3dbf259cb668',
    siteId: 'default-site',
    mfaVerified: true,
  }, JWT_SECRET);

  console.log('--- Testing Create Article ---');
  try {
    const res = await instance.post(`${API_URL}/articles`, {
      title: 'Test Article',
      content: 'This is a test article content.',
      status: 'DRAFT',
      siteId: 'default-site',
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-site-id': 'default-site',
      },
    });
    console.log('Create Status:', res.status);
    console.log('✅ Create Successful!');
  } catch (err) {
    console.error('❌ Create Failed:', err.response?.status, JSON.stringify(err.response?.data) || err.message);
  }
}

testCreateArticle();
