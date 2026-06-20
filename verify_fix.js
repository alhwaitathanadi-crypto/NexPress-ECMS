const jwt = require('jsonwebtoken');
const axios = require('axios');

const JWT_SECRET = 'super-secret-key-for-local-dev';
const API_URL = 'http://localhost:3001/api';

async function verifyEmergencyUser() {
  const payload = {
    email: 'superadmin@nexpress.com',
    sub: '00000000-0000-0000-0000-000000000000',
    role: { id: 'admin-role', name: 'ADMIN', permissions: [{ id: 'all', name: 'all' }] },
    siteId: 'default-site',
    mfaVerified: true,
  };

  const token = jwt.sign(payload, JWT_SECRET);

  console.log('--- Verifying Emergency User ---');
  try {
    const res = await axios.get(`${API_URL}/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-site-id': 'default-site',
      },
    });
    console.log('Response Status:', res.status);
    console.log('Response Data:', JSON.stringify(res.data, null, 2));
    if (res.data.id === payload.sub) {
      console.log('✅ Emergency User Verified!');
    }
  } catch (err) {
    console.error('❌ Emergency User Failed:', err.response?.status, err.response?.data || err.message);
  }
}

async function verifyRegularUser() {
  // Use the first user from our previous DB inspection
  const payload = {
    email: 'admin@example.com',
    sub: 'e5e4258f-8d42-4592-9a64-3dbf259cb668',
    siteId: 'default-site',
    mfaVerified: true,
  };

  const token = jwt.sign(payload, JWT_SECRET);

  console.log('\n--- Verifying Regular User ---');
  try {
    const res = await axios.get(`${API_URL}/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'x-site-id': 'default-site',
      },
    });
    console.log('Response Status:', res.status);
    console.log('Response Data:', JSON.stringify(res.data, null, 2));
    if (res.data.id === payload.sub) {
      console.log('✅ Regular User Verified!');
    }
  } catch (err) {
    console.error('❌ Regular User Failed:', err.response?.status, err.response?.data || err.message);
  }
}

async function verifySubscriptionStatus(token, label) {
  console.log(`\n--- Verifying Subscription Status (${label}) ---`);
  try {
    const res = await axios.get(`${API_URL}/subscriptions/status`, {
      params: { siteId: 'default-site' },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log('Response Status:', res.status);
    console.log('Response Data:', JSON.stringify(res.data, null, 2));
    console.log('✅ Subscription Status Verified!');
  } catch (err) {
    console.error('❌ Subscription Status Failed:', err.response?.status, err.response?.data || err.message);
  }
}

async function run() {
  const emergencyToken = jwt.sign({
    email: 'superadmin@nexpress.com',
    sub: '00000000-0000-0000-0000-000000000000',
    role: { id: 'admin-role', name: 'ADMIN', permissions: [{ id: 'all', name: 'all' }] },
    siteId: 'default-site',
    mfaVerified: true,
  }, JWT_SECRET);

  const regularToken = jwt.sign({
    email: 'admin@example.com',
    sub: 'e5e4258f-8d42-4592-9a64-3dbf259cb668',
    siteId: 'default-site',
    mfaVerified: true,
  }, JWT_SECRET);

  await verifyEmergencyUser();
  await verifySubscriptionStatus(emergencyToken, 'Emergency');
  
  await verifyRegularUser();
  await verifySubscriptionStatus(regularToken, 'Regular');
}

run();
