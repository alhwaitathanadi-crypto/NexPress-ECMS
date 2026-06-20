const sqlite3 = require('better-sqlite3');
const db = new sqlite3('database.sqlite');
const rows = db.prepare('SELECT id, email FROM users').all();
console.log(JSON.stringify(rows, null, 2));
