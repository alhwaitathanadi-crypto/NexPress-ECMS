const Database = require('better-sqlite3');
const db = new Database('database.sqlite');

try {
  const logs = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 10').all();
  console.log(JSON.stringify(logs, null, 2));
} catch (err) {
  console.error('Error fetching logs:', err.message);
} finally {
  db.close();
}
