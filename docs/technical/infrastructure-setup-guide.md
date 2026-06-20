# Environment & Infrastructure Setup Guide

دليل يوضح كيفية إعداد وتشغيل المشروع في البيئات المختلفة وملف المتغيرات `.env`.

## 1. Environment Variables (ملف `.env`)
المتغيرات الأساسية التي يجب توفرها في أي بيئة:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=secret
DB_NAME=news_dashboard

# JWT Authentication
JWT_SECRET=super_secret_key_change_in_production
JWT_EXPIRATION=1d

# AI Services Integration
GEMINI_API_KEY=...

# WordPress Integration
WP_URL=https://target-news-site.com
WP_API_USER=admin
WP_APP_PASSWORD=xxxx-yyyy-zzzz-wwwww

# Storage (Cloudflare R2 or Local Storage on Hostinger)
# If using Cloudflare R2:
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
R2_BUCKET_NAME=
# Or for Local Storage on VPS (e.g. /public/uploads)
LOCAL_STORAGE_PATH=./uploads
```

## 2. Local Setup (البيئة المحلية)
1. تثبيت `Node.js` (LTS 18+) و `npm/yarn/pnpm`.
2. تثبيت قاعدة بيانات PostgreSQL وتشغيلها.
3. استنساخ المستودع عبر `git clone`.
4. داخل مجلد Backend:
   - `npm install`
   - إعداد ملف `.env` مطابق للمتغيرات في القسم السابق.
   - تشغيل `npm run start:dev` لتشغيل NestJS بوضع المراقبة `watch`.
5. داخل مجلد Frontend:
   - `npm install`
   - `npm run dev` للبدء.

## 3. Staging / Production Environment
*في بيئة الـ Hostinger Startup، سيتم الاعتماد على الـ VPS أو مساحة استضافة توفر NodeJS:*

- **Deployment Flow (CI/CD)**:
  1. عند عمل `PUSH` إلى `main` branch.
  2. يقوم GitHub Actions / GitLab CI بتشغيل جميع `Unit Tests` (Lint + Jest).
  3. بناء التطبيق `npm run build`.
  4. نقل مخرجات `dist` عبر SSH/Rsync إلى الخادم.
  5. استخدام أداة مثل `PM2` لتشغيل التطبيق باستمرار:
     `pm2 start dist/main.js --name news-api`

- **Database Migrations in Prod**:
  - يجب تشغيل أمر الهجرة عند كل تحديث لضمان تحديث قاعدة البيانات بدون فقد بيانات:
    `npm run typeorm migration:run`
