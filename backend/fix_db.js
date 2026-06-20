const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const dbPath = process.env.DATABASE_PATH || 'database.sqlite';
console.log(`Connecting to database at: ${dbPath}`);
const db = new Database(dbPath);

try {
  console.log("Checking User table...");
  const userColumns = db.prepare("PRAGMA table_info(users)").all();
  console.log("User Columns:", JSON.stringify(userColumns, null, 2));

  console.log("\nAttempting to add site_id to tasks...");
  db.prepare("ALTER TABLE tasks ADD COLUMN site_id VARCHAR").run();
  console.log("Successfully added site_id to tasks.");
} catch (err) {
  console.error("Error:", err.message);
} finally {
  db.close();
}
