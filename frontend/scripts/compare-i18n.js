const fs = require('fs');
const path = require('path');

function getKeys(obj, prefix = '') {
  let keys = [];
  for (let key in obj) {
    if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
      keys = keys.push(...getKeys(obj[key], prefix + key + '.'));
    } else {
      keys.push(prefix + key);
    }
  }
  return keys;
}

const ar = JSON.parse(fs.readFileSync(path.join(__dirname, '../messages/ar.json'), 'utf8'));
const en = JSON.parse(fs.readFileSync(path.join(__dirname, '../messages/en.json'), 'utf8'));

const arKeys = [];
function flatten(obj, prefix = '') {
  for (let key in obj) {
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      flatten(obj[key], prefix + key + '.');
    } else {
      arKeys.push(prefix + key);
    }
  }
}
flatten(ar);

const enKeys = [];
function flattenEn(obj, prefix = '') {
  for (let key in obj) {
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      flattenEn(obj[key], prefix + key + '.');
    } else {
      enKeys.push(prefix + key);
    }
  }
}
flattenEn(en);

const missingInEn = arKeys.filter(k => !enKeys.includes(k));
const missingInAr = enKeys.filter(k => !arKeys.includes(k));

console.log('Total AR Keys:', arKeys.length);
console.log('Total EN Keys:', enKeys.length);
console.log('Missing in EN:', missingInEn.length);
console.log('Missing in AR:', missingInAr.length);

if (missingInEn.length > 0) {
  console.log('\nTop 20 Missing in EN:');
  console.log(missingInEn.slice(0, 20));
}

if (missingInAr.length > 0) {
  console.log('\nTop 20 Missing in AR:');
  console.log(missingInAr.slice(0, 20));
}
