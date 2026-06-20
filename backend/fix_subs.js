const Database = require('better-sqlite3');
const db = new Database('database.sqlite');

try {
  console.log("Checking Subscriptions table...");
  const subColumns = db.prepare("PRAGMA table_info(subscriptions)").all();
  console.log("Subscription Columns:", JSON.stringify(subColumns, null, 2));

  // Check if siteId exists
  const hasSiteId = subColumns.some(c => c.name === 'siteId' || c.name === 'site_id');
  if (!hasSiteId) {
    console.log("siteId is missing in subscriptions. Adding it...");
    db.prepare("ALTER TABLE subscriptions ADD COLUMN siteId VARCHAR").run();
    console.log("Successfully added siteId to subscriptions.");
  } else {
    console.log("siteId already exists in subscriptions.");
  }
} catch (err) {
  console.error("Error:", err.message);
} finally {
  db.close();
}
