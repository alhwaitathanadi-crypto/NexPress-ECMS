import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MESSAGES_DIR = path.join(__dirname, "../messages");
const AR_FILE      = path.join(MESSAGES_DIR, "ar.json");
const EN_FILE      = path.join(MESSAGES_DIR, "en.json");

// ═══════════════════════════════════════════
// إضافة مفتاح ناقص في المسار الصحيح
// ═══════════════════════════════════════════
function setValueByPath(
  obj: Record<string, unknown>,
  keyPath: string,
  value: string
): void {
  const parts = keyPath.split(".");
  let current = obj;

  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i] as string;
    if (!(current as any)[part] || typeof (current as any)[part] !== "object") {
      (current as any)[part] = {};
    }
    current = (current as any)[part] as Record<string, unknown>;
  }

  const lastPart = parts[parts.length - 1] as string;

  // أضف فقط إذا كان المفتاح غير موجود
  if ((current as any)[lastPart] === undefined) {
    (current as any)[lastPart] = value;
  }
}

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
// الإصلاح التلقائي
// ═══════════════════════════════════════════
function fixMissingKeys(
  source: Record<string, unknown>,
  target: Record<string, unknown>,
  targetLang: "ar" | "en"
): number {
  const sourceKeys = extractKeys(source);
  const targetKeys = new Set(extractKeys(target));
  let fixedCount   = 0;

  for (const key of sourceKeys) {
    if (!targetKeys.has(key)) {
      const sourceValue = getValueByPath(source, key) as string;

      // ضع placeholder واضح
      const placeholder =
        targetLang === "en"
          ? `[MISSING: ${key}]`
          : `[مفقود: ${key}]`;

      setValueByPath(target, key, placeholder);
      console.log(`  ✚ أُضيف إلى ${targetLang}: ${key}`);
      fixedCount++;
    }
  }

  return fixedCount;
}

// ═══════════════════════════════════════════
// نقطة التشغيل
// ═══════════════════════════════════════════
function main(): void {
  const ar = JSON.parse(fs.readFileSync(AR_FILE, "utf-8"));
  const en = JSON.parse(fs.readFileSync(EN_FILE, "utf-8"));

  console.log("\n🔧 جاري إصلاح ملفات الترجمة...\n");

  console.log("── إصلاح en.json ──────────────────────");
  const fixedEN = fixMissingKeys(ar, en, "en");

  console.log("\n── إصلاح ar.json ──────────────────────");
  const fixedAR = fixMissingKeys(en, ar, "ar");

  // حفظ الملفات المحدّثة
  fs.writeFileSync(
    EN_FILE,
    JSON.stringify(en, null, 2) + "\n",
    "utf-8"
  );
  fs.writeFileSync(
    AR_FILE,
    JSON.stringify(ar, null, 2) + "\n",
    "utf-8"
  );

  console.log("\n══════════════════════════════════════");
  console.log(`✅ تم إصلاح ${fixedEN + fixedAR} مفتاح ناقص`);
  console.log(`   • en.json : ${fixedEN} مفتاح`);
  console.log(`   • ar.json : ${fixedAR} مفتاح`);
  console.log(
    "\n⚠️  راجع الـ placeholders واستبدلها بترجمات حقيقية!"
  );
  console.log("══════════════════════════════════════\n");
}

main();
