const Database = require('better-sqlite3');
const db = new Database('database.sqlite');

try {
  console.log("Checking Roles table...");
  const roleColumns = db.prepare("PRAGMA table_info(roles)").all();
  console.log("Role Columns:", JSON.stringify(roleColumns, null, 2));

  console.log("\nChecking Permissions table...");
  const permColumns = db.prepare("PRAGMA table_info(permissions)").all();
  console.log("Permission Columns:", JSON.stringify(permColumns, null, 2));
} catch (err) {
  console.error("Error:", err.message);
} finally {
  db.close();
}
