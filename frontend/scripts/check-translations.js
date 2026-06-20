/* eslint-disable @typescript-eslint/no-require-imports, no-console */
const fs = require('fs');
const path = require('path');

const MESSAGES_DIR = path.join(__dirname, '../messages');
const DEFAULT_LOCALE = 'ar';

/**
 * دقة فحص المفاتيح بشكل عميق
 */
function getAllKeys(obj, prefix = '') {
  let keys = [];
  for (const key of Object.keys(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
      keys = keys.concat(getAllKeys(obj[key], fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

function checkTranslations() {
  const files = fs.readdirSync(MESSAGES_DIR).filter(f => f.endsWith('.json'));
  const defaultFilePath = path.join(MESSAGES_DIR, `${DEFAULT_LOCALE}.json`);
  
  if (!fs.existsSync(defaultFilePath)) {
    console.error(`❌ Default locale file not found: ${DEFAULT_LOCALE}.json`);
    process.exit(1);
  }

  const defaultMessages = JSON.parse(fs.readFileSync(defaultFilePath, 'utf8'));
  const defaultKeys = getAllKeys(defaultMessages);
  
  console.log(`🔍 Source of truth: ${DEFAULT_LOCALE}.json (${defaultKeys.length} keys)`);
  
  let hasErrors = false;

  for (const file of files) {
    if (file === `${DEFAULT_LOCALE}.json`) continue;

    const locale = file.replace('.json', '');
    const filePath = path.join(MESSAGES_DIR, file);
    const messages = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const keys = getAllKeys(messages);
    
    const missing = defaultKeys.filter(k => !keys.includes(k));
    const extra = keys.filter(k => !defaultKeys.includes(k));

    if (missing.length > 0 || extra.length > 0) {
      console.log(`\n--- Locale: ${locale} ---`);
      if (missing.length > 0) {
        console.warn(`⚠️  Missing ${missing.length} keys:`);
        missing.forEach(k => console.warn(`   - ${k}`));
      }
      if (extra.length > 0) {
        console.info(`ℹ️  Found ${extra.length} extra keys (not in ${DEFAULT_LOCALE}):`);
        extra.forEach(k => console.info(`   + ${k}`));
      }
      hasErrors = true;
    } else {
      console.log(`✅ ${locale}: Perfect synchronization.`);
    }
  }

  if (hasErrors) {
    console.log('\n❌ Translation check failed. Please sync the files above.');
    // process.exit(1); // يمكنك تفعيل هذا ليفشل الـ CI
  } else {
    console.log('\n✨ All translations are synchronized.');
  }
}

checkTranslations();
