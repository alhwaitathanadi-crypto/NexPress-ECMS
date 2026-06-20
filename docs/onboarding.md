# Developer Onboarding Guide
## دليل انضمام المطورين

Welcome to the **NexPress** team! This guide will help you set up your local development environment and get started with the codebase.
أهلاً بك في فريق **NexPress**! سيساعدك هذا الدليل في إعداد بيئة التطوير المحلية والبدء في العمل على الكود.

## 1. Prerequisites — المتطلبات الأساسية

Ensure you have the following installed on your machine:
تأكد من تثبيت ما يلي على جهازك:
- **Node.js**: v18.x or higher.
- **npm**: v9.x or higher.
- **Docker**: For running the database locally (optional but recommended). (لتشغيل قاعدة البيانات محلياً - اختياري ولكن موصى به)
- **Expo Go**: (For Mobile) Download the app on your iOS/Android device. (للموبايل: قم بتحميل التطبيق على جهاز iOS/Android الخاص بك)

## 2. Initial Setup — الإعداد الأولي

### 2.1 Clone the Repository — استنساخ المستودع
```bash
git clone <repository-url>
cd news-dashboard
```

### 2.2 Install Dependencies — تثبيت التبعيات
Each module has its own dependencies:
كل موديول له تبعياته الخاصة:
```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install

# Mobile
cd ../mobile && npm install
```

### 2.3 Environment Variables — متغيرات البيئة
Copy the example files and fill in the required keys:
قم بنسخ ملفات الأمثلة وتعبئة المفاتيح المطلوبة:
- `backend/.env.example` -> `backend/.env`
- `frontend/.env.local.example` -> `frontend/.env.local`

## 3. Running the Project — تشغيل المشروع

You can run the full stack simultaneously:
يمكنك تشغيل المشروع بالكامل في آن واحد:

### 3.1 Start Backend (بدء الخلفية البرمجية)
```bash
cd backend
npm run start:dev
```

### 3.2 Start Frontend (بدء واجهة الويب)
```bash
cd frontend
npm run dev
```

### 3.3 Start Mobile (بدء تطبيق الموبايل)
```bash
cd mobile
npx expo start
```

## 4. Quality Standards — معايير الجودة

### 4.1 Testing (الاختبارات)
We use **Vitest** for unit/component testing and **Playwright** for E2E.
- `npm test`: Run all tests.
- `npm run test:ui`: Open Vitest UI.

### 4.2 Linting & Formatting (التنسيق والتدقيق)
- **Husky**: Pre-commit hooks run `lint-staged` to ensure zero errors are committed.
- **Prettier**: `npm run format` will fix styling issues automatically.

## 5. Project Structure — هيكل المشروع

- `/backend`: NestJS source code (App, Services, Controllers, Entities).
- `/frontend/src/types`: Centralized strict TypeScript interfaces.
- `/frontend/src/components/dashboard`: Widget architecture with `ErrorBoundary` isolation.
- `/docs`: Project policies and technical documentation.

## 6. Development Workflow — سير عمل التطوير

1.  **Documentation First (التوثيق أولاً)**: Before making architectural changes, review the `/docs/policies` folder. (قبل إجراء تغييرات في المعمارية، راجع مجلد السياسات)
2.  **No `any` Policy**: Use strict interfaces from `@/types`. (يُحظر استخدام any؛ استخدم الواجهات البرمجية الصارمة)
3.  **Localization (الترجمة)**: Update both `frontend/messages/ar.json` and `en.json`.
4.  **Verification**: Always run `npm test` and `npm run lint` before opening a PR. (قم دائماً بتشغيل الاختبارات والتدقيق قبل إرسال التعديلات)
