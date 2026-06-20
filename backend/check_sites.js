const Database = require('better-sqlite3');
const db = new Database('database.sqlite');

try {
  console.log("Checking Sites table...");
  const siteColumns = db.prepare("PRAGMA table_info(sites)").all();
  console.log("Site Columns:", JSON.stringify(siteColumns, null, 2));
} catch (err) {
  console.error("Error:", err.message);
} finally {
  db.close();
}
