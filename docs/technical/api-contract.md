# API Contract / Swagger Outline

يوضح هذا المستند الواجهات البرمجية (APIs) الأساسية التي سيتم توفيرها بواسطة NestJS. (سيتم توليد توثيق Swagger تفصيلي تلقائياً لاحقاً `swagger-ui`).

## 1. Auth Endpoint
- **`POST /api/auth/login`**:
  - **Body**: `{ email, password }`
  - **Response**: `{ access_token: string, user: { id, email, fullName, role: { id, name, permissions: [] } } }`
- **`GET /api/users/me`**: Get current profile.
- **`PATCH /api/users/me`**: Update profile/password.
  - **Body**: `{ fullName?, email?, password? }`

## 2. Articles CRUD & Workflow
- **`POST /api/articles`** *(إنشاء مقال ومسودة)*
  - **Auth**: Required (Reporter/Editor)
  - **Body**: `{ title, content, type (e.g. BREAKING_NEWS) }`
  - **Response**: `201 Created` with Article Object.

- **`GET /api/articles`** *(عرض المقالات)*
  - **Query Params**: `?status=DRAFT&page=1&limit=20`
  - **Response**: Paginated list of articles.

- **`GET /api/articles/:id`** *(جلب تفاصيل المقال)*
  - **Response**: Article object + Author info + Assets.

- **`PUT /api/articles/:id`** *(تحديث المحتوى)*
  - **Body**: `{ title, content, etc. }`

- **`PATCH /api/articles/:id/status`** *(سير العمل التحريري)*
  - **Body**: `{ status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' }`
  - **Auth**: Role dependent (e.g. Only Editors/Fact-Checkers can approve).

## 3. AI Processing
- **`POST /api/articles/:id/ai-analyze`** *(معالجة بالذكاء الاصطناعي)*
  - **Auth**: Required
  - **Body**: `{ action: 'SUMMARIZE' | 'REWRITE' | 'FACT_CHECK_PREDICT' }`
  - **Response**: `{ result: string, suggestions: [] }`

- **`POST /api/users/roles`**: Create new role with permissions.
- **`GET /api/users/roles`**: List all roles.
- **`GET /api/users/permissions`**: List all available permissions.
- **`POST /api/articles/:id/publish`** *(النشر إلى ووردبريس)*
  - **Auth**: Admin/Chief Editor
  - **Response**: `{ success: true, wp_post_url: string }`

- **`POST /api/media/upload`** *(رفع الوسائط)*
  - **Body**: `multipart/form-data` (file)
  - **Response**: `{ id, url, filename }`
- **`GET /api/media`**: List all uploaded assets.
- **`PATCH /api/media/:id`**: Update asset metadata (alt text).
  - **Body**: `{ altText: string }`
- **`DELETE /api/media/:id`**: Delete asset from DB and disk.

## 6. Notifications
- **`GET /api/notifications`** *(جلب إشعارات المستخدم الحالي)*
  - **Response**: List of Unread Notifications.
- **`PATCH /api/notifications/:id/read`** *(تحديد كمقروء)*

## 7. Comments & Discussions (التعليقات)
- **`POST /api/articles/:id/comments`**: Create a comment.
- **`GET /api/articles/:id/comments`**: Retrieve comments for an article.
- **`DELETE /api/comments/:id`**: Administrative deletion.

## 8. Taxonomy (Categories & Tags)
- **`GET /api/categories`**, **`POST /api/categories`**: Category management.
- **`GET /api/tags`**, **`POST /api/tags`**: Global tag management.

## 9. Newsletters (النشرات البريدية)
- **`POST /api/newsletters/subscribe`**: Public subscription endpoint.
- **`POST /api/newsletters/campaigns`**: Create a new email.
- **`POST /api/newsletters/campaigns/:id/send`**: Trigger email broadcast.
