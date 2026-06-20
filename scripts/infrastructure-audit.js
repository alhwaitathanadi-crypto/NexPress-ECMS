const fs = require('fs');
const path = require('path');

/**
 * NexPress Infrastructure Health Audit
 * This script runs before git push to prevent critical configuration errors.
 */

const SEVERITY = {
  ERROR: '🔴 ERROR',
  WARNING: '🟡 WARNING',
};

let hasErrors = false;

function log(severity, message) {
  console.log(`${severity}: ${message}`);
  if (severity === SEVERITY.ERROR) hasErrors = true;
}

// 1. Check Backend Synchronization (Anti-Data-Loss)
function auditBackendSync() {
  const appModulePath = path.join(__dirname, '..', 'backend', 'src', 'app.module.ts');
  if (fs.existsSync(appModulePath)) {
    const content = fs.readFileSync(appModulePath, 'utf8');
    // Regex to find active (uncommented) synchronize: true
    const activeSyncTrue = /^\s*synchronize\s*:\s*true/m.test(content);
    const activeSyncFalse = /^\s*synchronize\s*:\s*false/m.test(content);
    
    if (activeSyncTrue) {
      log(SEVERITY.ERROR, 'Database synchronization is ENABLED (synchronize: true) in app.module.ts. This causes DATA LOSS in production.');
    } else if (activeSyncFalse) {
      console.log('✅ Backend: synchronize is safely disabled.');
    } else {
      log(SEVERITY.WARNING, 'Could not find explicit synchronize setting in app.module.ts.');
    }
  }
}

// 2. Check Frontend CSP (Production Connectivity)
function auditFrontendCSP() {
  const nextConfigPath = path.join(__dirname, '..', 'frontend', 'next.config.ts');
  if (fs.existsSync(nextConfigPath)) {
    const content = fs.readFileSync(nextConfigPath, 'utf8');
    const requiredDomains = ['news-api-09e3.onrender.com'];
    
    for (const domain of requiredDomains) {
      if (!content.includes(domain)) {
        log(SEVERITY.ERROR, `Next Config is missing production domain "${domain}" in CSP or Rewrites. This will break the live site.`);
      }
    }
    
    if (content.includes('localhost:3002') || content.includes('127.0.0.1:3002')) {
      log(SEVERITY.ERROR, 'Found legacy port 3002 references in next.config.ts. Use 3005 for stability.');
    } else {
      console.log('✅ Frontend: CSP and Ports look correct.');
    }
  }
}

// 3. Check API URLs (Cross-Platform consistency)
function auditFrontendConstants() {
  const constantsPath = path.join(__dirname, '..', 'frontend', 'src', 'constants', 'index.ts');
  if (fs.existsSync(constantsPath)) {
    const content = fs.readFileSync(constantsPath, 'utf8');
    if (content.includes('3001') || content.includes('3002')) {
      log(SEVERITY.WARNING, 'Found potential legacy port references (3001/3002) in frontend constants. Ensure they are correct.');
    } else if (content.includes('3005')) {
      console.log('✅ Frontend: Constants are using stable port 3005.');
    }
  }
}

console.log('\n🔍 Starting Infrastructure Health Audit...\n');

auditBackendSync();
auditFrontendCSP();
auditFrontendConstants();

if (hasErrors) {
  console.log('\n❌ Audit FAILED. Please fix the errors above before pushing to git.\n');
  process.exit(1);
} else {
  console.log('\n✨ Audit PASSED. Infrastructure is healthy.\n');
  process.exit(0);
}
