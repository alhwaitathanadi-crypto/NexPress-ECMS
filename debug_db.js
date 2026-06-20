const path = require('path');
const sqlite3 = require(path.join(__dirname, 'backend', 'node_modules', 'sqlite3')).verbose();
const db = new sqlite3.Database(path.join(__dirname, 'backend', 'database.sqlite'));

db.all("SELECT id, email FROM users", [], (err, rows) => {
  if (err) {
    console.error(err.message);
    return;
  }
  console.log('--- USER DATA START ---');
  console.log(JSON.stringify(rows, null, 2));
  console.log('--- USER DATA END ---');
  db.close();
});
