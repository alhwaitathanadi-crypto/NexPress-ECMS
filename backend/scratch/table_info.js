const sqlite3 = require('better-sqlite3');
const db = new sqlite3('database.sqlite');
const info = db.prepare('PRAGMA table_info(users)').all();
console.log(JSON.stringify(info, null, 2));
