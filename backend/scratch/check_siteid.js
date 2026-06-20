const sqlite3 = require('better-sqlite3');
const db = new sqlite3('database.sqlite');
const row = db.prepare('SELECT id, email, siteId FROM users WHERE email = ?').get('hanadi.1govuc@gmail.com');
console.log(JSON.stringify(row, null, 2));
