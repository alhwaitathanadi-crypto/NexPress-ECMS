const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('backend/database.sqlite');

db.all("SELECT id, email, is_2fa_enabled, two_factor_secret FROM users", [], (err, rows) => {
  if (err) {
    console.error(err.message);
    return;
  }
  console.log(JSON.stringify(rows, null, 2));
  db.close();
});
