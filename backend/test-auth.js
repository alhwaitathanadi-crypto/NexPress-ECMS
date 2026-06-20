const http = require('http');

const request = (options, data) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve({
        status: res.statusCode,
        headers: res.headers,
        body: body ? JSON.parse(body) : null
      }));
    });
    req.on('error', reject);
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
};

async function test() {
  console.log('Registering user...');
  const regRes = await request({
    hostname: 'localhost',
    port: 3001,
    path: '/api/tenants/register',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    email: 'testauth@nexpress.io',
    password: 'password123',
    firstName: 'Test',
    lastName: 'Auth',
    companyName: 'Auth Co',
    siteName: 'Auth Site',
    domain: `authsite${Date.now()}.nexpress.io`
  });

  console.log('Reg Response:', regRes.status, regRes.body);

  console.log('Logging in...');
  const loginRes = await request({
    hostname: 'localhost',
    port: 3001,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, {
    email: 'testauth@nexpress.io',
    password: 'password123'
  });

  console.log('Login Response:', loginRes.status, loginRes.body);
  const cookies = loginRes.headers['set-cookie'];
  console.log('Cookies:', cookies);

  if (cookies) {
    console.log('Fetching /users/me...');
    const meRes = await request({
      hostname: 'localhost',
      port: 3001,
      path: '/api/users/me',
      method: 'GET',
      headers: { 
        'Cookie': cookies[0].split(';')[0] // Send the access_token
      }
    });
    console.log('Me Response:', meRes.status, meRes.body);
  }
}

test();
