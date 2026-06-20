const sqlite3 = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

let dbPath = 'backend/database.sqlite';
try {
  const envPath = path.join(__dirname, 'backend', '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/^DATABASE_PATH=(.+)$/m);
    if (match && match[1]) {
      dbPath = match[1].trim();
    }
  }
} catch (e) {}

console.log(`Connecting to SQLite database at: ${dbPath}`);
const db = new sqlite3(dbPath);

try {
  const users = db.prepare('SELECT id, email, fullName, site_id FROM users').all();
  console.log('Users:', users);

  const sites = db.prepare('SELECT id, name, domain FROM sites').all();
  console.log('Sites:', sites);
} catch (err) {
  console.error('Error querying database:', err.message);
} finally {
  db.close();
}
