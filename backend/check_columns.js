const Database = require('better-sqlite3');
const db = new Database('database.sqlite');

try {
  const columns = db.prepare("PRAGMA table_info(audit_logs)").all();
  console.log("Audit Logs Columns:", JSON.stringify(columns, null, 2));
  
  const tasksColumns = db.prepare("PRAGMA table_info(tasks)").all();
  console.log("Tasks Columns:", JSON.stringify(tasksColumns, null, 2));
} catch (err) {
  console.error("Error inspecting DB:", err.message);
} finally {
  db.close();
}
