const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const dbPath = process.env.DATABASE_PATH || 'database.sqlite';
console.log(`Connecting to database at: ${dbPath}`);
const db = new Database(dbPath);

const logs = [
  { action: 'LOGIN_SUCCESS', entityType: 'AUTH', status: 'SUCCESS', details: { ip: '192.168.1.45' } },
  { action: 'ARTICLE_CREATED', entityType: 'ARTICLES', status: 'SUCCESS', details: { title: 'Security Hardening Guide' } },
  { action: 'USER_ROLE_CHANGED', entityType: 'USERS', status: 'SUCCESS', details: { from: 'EDITOR', to: 'ADMIN' } },
  { action: 'TASK_CREATED', entityType: 'TASKS', status: 'SUCCESS', details: { title: 'Review Privacy Policy' } },
  { action: 'LOGIN_FAILED', entityType: 'AUTH', status: 'FAILED', details: { reason: 'Invalid password' } },
  { action: 'MFA_VERIFIED', entityType: 'AUTH', status: 'SUCCESS', details: { method: 'TOTP' } },
  { action: 'ADMIN_ACTION', entityType: 'SYSTEM', status: 'SUCCESS', details: { action: 'Database backup started' } },
  { action: 'ARTICLE_DELETED', entityType: 'ARTICLES', status: 'SUCCESS', details: { id: 'deleted-id-123' } },
];

try {
  const stmt = db.prepare(`
    INSERT INTO audit_logs (id, action, entityType, status, details, created_at, user_id, site_id, ipAddress, user_agent, role)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const userId = '005f240e-ab6c-44fa-85a1-85010f57f7b1'; // Existing admin
  const siteId = 'default-site';

  logs.forEach((log, i) => {
    const id = uuidv4();
    const createdAt = new Date(Date.now() - i * 1000 * 60 * 60).toISOString().replace('T', ' ').substring(0, 19);
    stmt.run(
      id,
      log.action,
      log.entityType,
      log.status,
      JSON.stringify(log.details),
      createdAt,
      userId,
      siteId,
      '192.168.1.' + (10 + i),
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      'ADMIN'
    );
  });

  console.log(`Successfully seeded ${logs.length} audit logs.`);
} catch (err) {
  console.error('Seeding failed:', err.message);
} finally {
  db.close();
}
