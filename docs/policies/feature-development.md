# Feature Development Policy
## سياسة تطوير الميزات

هذه السياسة إلزامية عند إضافة أي ميزة 
أو تعديل أي كود في المشروع.
لا يُعتبر العمل منتهياً إلا بعد اجتياز 
جميع نقاط هذه القائمة.

═══════════════════════════════════════
CHECKLIST — يجب تنفيذ كل نقطة بالترتيب
═══════════════════════════════════════

## 1. BACKEND (NestJS)
- [ ] تم إنشاء/تحديث الـ Entity
- [ ] تم إنشاء/تحديث الـ DTO (CreateDTO + UpdateDTO)
- [ ] تم إنشاء/تحديث الـ Service
- [ ] تم إنشاء/تحديث الـ Controller
- [ ] تم حماية الـ Endpoints بـ AuthGuard + RolesGuard
- [ ] تم تحديث Swagger (@ApiTags, @ApiBearerAuth)
- [ ] تم إضافة الـ Entity في app.module.ts
- [ ] npm run build → zero errors

## 2. DATABASE
- [ ] تم إضافة الجدول الجديد في قائمة entities
- [ ] تم إضافة الـ Indexes المطلوبة
- [ ] تم التحقق من العلاقات (Relations) صحيحة
- [ ] تم اختبار الـ Migration

## 3. FRONTEND (Next.js)
- [ ] تم إضافة Translation Keys في ar.json
- [ ] تم إضافة نفس المفاتيح في en.json
- [ ] تم تحديث api.ts service إذا كان هناك endpoint جديد
- [ ] تم إضافة الصفحة في navigation/sidebar
- [ ] تم التحقق من RTL (Arabic) يعمل صحيح
- [ ] تم التحقق من LTR (English) يعمل صحيح
- [ ] تم التحقق من Dark Mode يعمل صحيح
- [ ] تم التحقق من Light Mode يعمل صحيح
- [ ] تم التحقق من Mobile Responsive
- [ ] npm run build → zero errors

## 4. MOBILE (Expo)
- [ ] تم تحديث api service في Mobile
- [ ] تم إضافة الشاشة الجديدة في AppNavigator.tsx
- [ ] تم إضافة Translation Keys في Mobile
- [ ] تم التحقق من iOS يعمل صحيح
- [ ] تم التحقق من Android يعمل صحيح
- [ ] تم مراعاة RTL في الشاشة الجديدة

## 5. TRANSLATION — الأهم
- [ ] كل نص ظاهر للمستخدم موجود في ar.json
- [ ] كل نص ظاهر للمستخدم موجود في en.json
- [ ] لا يوجد نص Hardcoded بالعربية أو الإنجليزية
      في أي Component
- [ ] تم اختبار التبديل بين AR و EN يعمل بدون أخطاء
- [ ] تم استخدام English Numerals (1,2,3) 
      في كلا اللغتين

## 6. REAL-TIME (Socket.io)
إذا كانت الميزة تؤثر على بيانات مشتركة:
- [ ] تم إضافة Socket Event في Backend
- [ ] تم الاستماع للـ Event في Frontend
- [ ] تم الاستماع للـ Event في Mobile
- [ ] تم اختبار التحديث الفوري يعمل

## 7. NOTIFICATIONS
إذا كانت الميزة تحتاج إشعار:
- [ ] تم إضافة Notification Type جديد
- [ ] تم إرسال الإشعار من Backend
- [ ] يظهر الإشعار في Dashboard
- [ ] يظهر الإشعار في Mobile
- [ ] تم اختبار @mention إذا كان مطلوباً

## 8. PERMISSIONS (RBAC)
- [ ] تم تحديد من يستطيع الوصول لهذه الميزة
- [ ] تم تحديث roles-permissions-matrix.md
- [ ] تم حماية الـ Endpoints بالأدوار الصحيحة
- [ ] تم إخفاء UI Elements حسب الدور

## 9. AUDIT LOG
- [ ] تم تسجيل العمليات الحساسة في AuditLog
      (إنشاء، تعديل، حذف، نشر)

## 10. TESTING
- [ ] تم كتابة Unit Test للـ Service
- [ ] تم اختبار الـ Endpoint عبر Swagger
- [ ] تم اختبار الميزة يدوياً على Web
- [ ] تم اختبار الميزة يدوياً على Mobile
- [ ] تم اختبار في AR و EN
- [ ] تم اختبار في Dark و Light Mode

## 11. DOCUMENTATION
- [ ] تم تحديث api-contract.md إذا كان 
      هناك endpoint جديد
- [ ] تم تحديث roles-permissions-matrix.md
      إذا تغيرت الصلاحيات
- [ ] تم تحديث editor_guide.md إذا كانت
      الميزة للمحررين

## 12. GIT
- [ ] Commit message واضح:
      feat: add [feature name]
      fix: resolve [issue]
      refactor: improve [component]
- [ ] لا يوجد console.log متروك
- [ ] لا يوجد كود معلق (commented code)
- [ ] npm run build يمر بدون أخطاء
- [ ] git push → GitHub Actions يمر

═══════════════════════════════════════
TRANSLATION KEYS RULE — القاعدة الذهبية
═══════════════════════════════════════

عند إضافة أي نص جديد في الكود:

❌ خاطئ:
<h1>المقالات</h1>
<button>حفظ</button>

✅ صحيح:
<h1>{t('Articles.title')}</h1>
<button>{t('Common.save')}</button>

ثم في ar.json:
{
  "Articles": {
    "title": "المقالات"
  },
  "Common": {
    "save": "حفظ"
  }
}

وفي en.json:
{
  "Articles": {
    "title": "Articles"
  },
  "Common": {
    "save": "Save"
  }
}

═══════════════════════════════════════
QUICK CHECKLIST — للميزات البسيطة
═══════════════════════════════════════

للتعديلات الصغيرة فقط، تأكد من:
□ ar.json + en.json محدّثان
□ Mobile محدّث إذا تأثر
□ npm run build يمر
□ اختبرت في AR و EN
□ اختبرت في Dark و Light

═══════════════════════════════════════
