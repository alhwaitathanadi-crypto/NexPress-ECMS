const fs = require('fs');
const path = require('path');

const arPath = '/Users/ahmedmohammed/news-dashboard/frontend/messages/ar.json';
const enPath = '/Users/ahmedmohammed/news-dashboard/frontend/messages/en.json';

try {
  const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));
  let arRaw = fs.readFileSync(arPath, 'utf8');

  // Remove control characters (except newline, tab, carriage return)
  // This helps clean up ^D (0x04) and others
  const arClean = arRaw.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  let ar;
  try {
    ar = JSON.parse(arClean);
  } catch (e) {
    console.error('Failed to parse cleaned ar.json. Building from scratch based on en.json.');
    ar = {};
  }

  const translations = {
    'Common.actions.save': 'حفظ',
    'Common.actions.cancel': 'إلغاء',
    'Common.actions.delete': 'حذف',
    'Common.actions.edit': 'تعديل',
    'Common.actions.view': 'عرض',
    'Common.actions.unpublish': 'إلغاء النشر',
    'Common.actions.publish': 'نشر',
    'Common.status.published': 'منشور',
    'Common.status.draft': 'مسودة',
    'Articles.title': 'المقالات',
    'Articles.subtitle': 'إدارة ونشر المحتوى الخاص بك',
    'Articles.newArticle': 'مقال جديد',
    'Articles.noArticles': 'لم يتم العثور على مقالات',
    'Articles.statuses.all': 'جميع الحالات',
    'Articles.statuses.draft': 'مسودة',
    'Articles.statuses.pending': 'بانتظار المراجعة',
    'Articles.statuses.approved': 'تمت الموافقة',
    'Articles.statuses.rejected': 'مرفوض',
    'Articles.statuses.published': 'منشور',
    'Articles.filters.category': 'تصفية حسب التصنيف',
    'Articles.advancedFilter': 'فلاتر متقدمة',
    'Analytics.title': 'التحليلات',
    'Analytics.stats.totalViews': 'إجمالي المشاهدات',
    'Categories.title': 'التصنيفات',
    'Authors.title': 'الكتاب والمؤلفون',
    'Ads.title': 'الإعلانات',
    'Newsletters.title': 'النشرات البريدية'
  };

  function deepMerge(target, source) {
    for (const key in source) {
      if (typeof source[key] === 'object' && source[key] !== null && !Array.isArray(source[key])) {
        if (!target[key]) target[key] = {};
        deepMerge(target[key], source[key]);
      } else {
        // Only set if not already present or if it was corrupted
        if (!target[key]) {
          target[key] = source[key];
        }
      }
    }
  }

  // First, ensure all keys from EN exist in AR
  // We'll use EN keys as placeholders if AR is missing them
  function syncKeys(source, target) {
    for (const key in source) {
      if (typeof source[key] === 'object' && source[key] !== null) {
        if (!target[key]) target[key] = {};
        syncKeys(source[key], target[key]);
      } else {
        if (!target[key]) {
          target[key] = source[key]; // Fallback to English key temporarily
        }
      }
    }
  }

  syncKeys(en, ar);

  // Now apply our known Arabic overrides
  for (const [keyPath, value] of Object.entries(translations)) {
    const parts = keyPath.split('.');
    let current = ar;
    for (let i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]]) current[parts[i]] = {};
        current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
  }

  fs.writeFileSync(arPath, JSON.stringify(ar, null, 2), 'utf8');
  console.log('ar.json has been cleaned and synced successfully.');
} catch (err) {
  console.error('Critical error:', err);
  process.exit(1);
}
