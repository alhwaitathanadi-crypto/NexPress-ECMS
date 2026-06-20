# API Quick Reference
## المرجع السريع للواجهة البرمجية (API)

This document provides a summary of the key API endpoints for developers integrating with the News Dashboard backend.
يوفر هذا المستند ملخصاً لنقاط النهاية (Endpoints) الرئيسية للمطورين الذين يقومون بالتكامل مع الخلفية البرمجية لـ News Dashboard.

## 1. Authentication — المصادقة
All protected requests must include the JWT token in the `Authorization` header.
يجب أن تتضمن جميع الطلبات المحمية توكن JWT في هيدر `Authorization`.

```http
Authorization: Bearer <your-jwt-token>
```

## 2. Core Endpoints — نقاط النهاية الأساسية

### 2.1 Articles (المقالات)
- `GET /articles`: List all articles (pagination & filters supported). (قائمة بجميع المقالات - يدعم التقسيم والفلترة)
- `POST /articles`: Create a new article. (إنشاء مقال جديد)
- `GET /articles/:id`: Get article details. (الحصول على تفاصيل المقال)
- `PATCH /articles/:id/ai-analysis`: Trigger AI analysis for a specific article. (بدء تحليل الذكاء الاصطناعي لمقال معين)
- `GET /articles/:id/revisions`: Get the history of changes for an article. (الحصول على سجل التغييرات للمقال)

### 2.2 Trends (الترندات)
- `GET /trends`: Get current trending topics from all sources. (الحصول على مواضيع الترند الحالية من جميع المصادر)
- `GET /trends/suggestions/:topic`: Generate AI hooks for a specific trending topic. (توليد اقتراحات AI لموضوع ترند معين)

### 2.3 System Settings (إعدادات النظام)
- `GET /settings/system`: (Admin) Get global API keys and custom code injection snippets. (الحصول على مفاتيح API العالمية وحقن الكود المخصص)
- `PATCH /settings/system`: (Admin) Update global system configuration. (تحديث تكوين النظام العالمي)

## 3. Frontend Hooks — هوكس الواجهة الأمامية

### 3.1 `useWidgetData<T>`
The standard hook for fetching dashboard widget data with built-in React Query support.
الهوك القياسي لجلب بيانات الويدجت مع دعم React Query المدمج.

- **Retries**: 3 automatic attempts on failure. (3 محاولات تلقائية عند الفشل)
- **Caching**: 30s stale time by default. (تخزين مؤقت لمدة 30 ثانية افتراضياً)
- **Cleanup**: Automatic AbortController management. (إدارة آليّة لإلغاء الطلبات)

```tsx
const { data, loading, error, refetch } = useWidgetData<Article[]>({
  endpoint: '/articles',
  params: { limit: 5 },
  transform: (raw) => (raw as any).items
});
```

## 4. Common Data Shapes — نماذج البيانات الشائعة

### Article Object (كائن المقال)
Strictly typed in `src/types/article.types.ts`.
```typescript
interface Article {
  id: string;
  title: string;
  status: 'DRAFT' | 'PUBLISHED' | 'APPROVED' | 'PENDING_REVIEW' | 'REJECTED';
  author: Author;
  views: number;
  createdAt: string;
}
```

## 5. Error Codes — أكواد الأخطاء
- `401 Unauthorized`: Token missing or invalid. (التوكن مفقود أو غير صالح)
- `403 Forbidden`: User role does not have permission for this action. (دور المستخدم لا يملك صلاحية لهذا الإجراء)
- `404 Not Found`: Entity (Article/User) does not exist. (العنصر غير موجود)
- `422 Unprocessable Entity`: Validation failed (check DTO constraints). (فشل التحقق من البيانات)

---
*Note: For the full interactive reference, run the backend and visit `/api/docs` in your browser.*
*ملاحظة: للمرجع التفاعلي الكامل، قم بتشغيل الخلفية البرمجية وزيارة `/api/docs` في متصفحك.*
