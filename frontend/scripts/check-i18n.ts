import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ═══════════════════════════════════════════
// الإعداد
// ═══════════════════════════════════════════
const LOCALES_DIR = path.join(__dirname, "../messages");
const AR_FILE = path.join(LOCALES_DIR, "ar.json");
const EN_FILE = path.join(LOCALES_DIR, "en.json");

interface DiffResult {
  missingInEN:  string[];
  missingInAR:  string[];
  emptyInEN:    string[];
  emptyInAR:    string[];
  totalKeys:    number;
}

// ═══════════════════════════════════════════
// استخراج كل المفاتيح بشكل متداخل (nested)
// ═══════════════════════════════════════════
function extractKeys(
  obj: Record<string, unknown>,
  prefix = ""
): string[] {
  const keys: string[] = [];

  for (const key of Object.keys(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    const value   = obj[key];

    if (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value)
    ) {
      keys.push(
        ...extractKeys(value as Record<string, unknown>, fullKey)
      );
    } else {
      keys.push(fullKey);
    }
  }

  return keys;
}

// ═══════════════════════════════════════════
// التحقق من القيم الفارغة
// ═══════════════════════════════════════════
function getValueByPath(
  obj: Record<string, unknown>,
  keyPath: string
): unknown {
  return keyPath
    .split(".")
    .reduce<unknown>((acc, part) => {
      if (acc && typeof acc === "object") {
        return (acc as any)[part];
      }
      return undefined;
    }, obj);
}

// ═══════════════════════════════════════════
// المقارنة الرئيسية
// ═══════════════════════════════════════════
function compareTranslations(
  ar: Record<string, unknown>,
  en: Record<string, unknown>
): DiffResult {
  const arKeys = extractKeys(ar);
  const enKeys = extractKeys(en);

  const arSet = new Set(arKeys);
  const enSet = new Set(enKeys);

  // مفاتيح موجودة في AR وغير موجودة في EN
  const missingInEN = arKeys.filter((k) => !enSet.has(k));

  // مفاتيح موجودة في EN وغير موجودة في AR
  const missingInAR = enKeys.filter((k) => !arSet.has(k));

  // مفاتيح موجودة لكن قيمتها فارغة أو placeholder
  const isPlaceholder = (val: unknown) => {
    if (typeof val !== "string") return false;
    const v = val.trim();
    return (
      v === "" ||
      v.startsWith("[MISSING:") ||
      v.startsWith("[مفقود:") ||
      v.includes("[MISSING:") ||
      v.includes("[مفقود:")
    );
  };

  const emptyInEN = enKeys.filter((k) => {
    const val = getValueByPath(en, k);
    return isPlaceholder(val) || val === null || val === undefined;
  });

  const emptyInAR = arKeys.filter((k) => {
    const val = getValueByPath(ar, k);
    return isPlaceholder(val) || val === null || val === undefined;
  });

  const totalKeys = new Set([...arKeys, ...enKeys]).size;

  return { missingInEN, missingInAR, emptyInEN, emptyInAR, totalKeys };
}

// ═══════════════════════════════════════════
// طباعة التقرير
// ═══════════════════════════════════════════
function printReport(diff: DiffResult): void {
  const {
    missingInEN,
    missingInAR,
    emptyInEN,
    emptyInAR,
    totalKeys,
  } = diff;

  console.log("\n╔══════════════════════════════════════════╗");
  console.log("║       i18n Sync Report — NexPress        ║");
  console.log("╚══════════════════════════════════════════╝\n");

  console.log(`📊 إجمالي المفاتيح الفريدة : ${totalKeys}`);
  console.log(`❌ ناقص في EN             : ${missingInEN.length}`);
  console.log(`❌ ناقص في AR             : ${missingInAR.length}`);
  console.log(`⚠️  فارغ في EN             : ${emptyInEN.length}`);
  console.log(`⚠️  فارغ في AR             : ${emptyInAR.length}`);

  // ─── ناقص في EN ───────────────────────────
  if (missingInEN.length > 0) {
    console.log("\n─────────────────────────────────────────");
    console.log("❌ مفاتيح ناقصة في en.json:\n");
    missingInEN.forEach((k) => console.log(`   • ${k}`));
  }

  // ─── ناقص في AR ───────────────────────────
  if (missingInAR.length > 0) {
    console.log("\n─────────────────────────────────────────");
    console.log("❌ مفاتيح ناقصة في ar.json:\n");
    missingInAR.forEach((k) => console.log(`   • ${k}`));
  }

  // ─── فارغ في EN ───────────────────────────
  if (emptyInEN.length > 0) {
    console.log("\n─────────────────────────────────────────");
    console.log("⚠️  مفاتيح فارغة في en.json:\n");
    emptyInEN.forEach((k) => console.log(`   • ${k}`));
  }

  // ─── فارغ في AR ───────────────────────────
  if (emptyInAR.length > 0) {
    console.log("\n─────────────────────────────────────────");
    console.log("⚠️  مفاتيح فارغة في ar.json:\n");
    emptyInAR.forEach((k) => console.log(`   • ${k}`));
  }

  // ─── النتيجة النهائية ──────────────────────
  console.log("\n══════════════════════════════════════════");

  const totalIssues =
    missingInEN.length +
    missingInAR.length +
    emptyInEN.length +
    emptyInAR.length;

  if (totalIssues === 0) {
    console.log("✅ الملفان متزامنان بالكامل — لا توجد مشاكل!");
  } else {
    console.log(`🔴 يوجد ${totalIssues} مشكلة تحتاج إصلاحاً`);
    console.log("   شغّل: npm run fix:i18n لإصلاح تلقائي\n");
    process.exit(1); // يُفشل CI/CD إذا وجدت مشاكل
  }

  console.log("══════════════════════════════════════════\n");
}

// ═══════════════════════════════════════════
// نقطة التشغيل الرئيسية
// ═══════════════════════════════════════════
function main(): void {
  // التحقق من وجود الملفات
  if (!fs.existsSync(AR_FILE)) {
    console.error(`❌ الملف غير موجود: ${AR_FILE}`);
    process.exit(1);
  }
  if (!fs.existsSync(EN_FILE)) {
    console.error(`❌ الملف غير موجود: ${EN_FILE}`);
    process.exit(1);
  }

  const ar = JSON.parse(fs.readFileSync(AR_FILE, "utf-8"));
  const en = JSON.parse(fs.readFileSync(EN_FILE, "utf-8"));

  const diff = compareTranslations(ar, en);
  printReport(diff);
}

main();
