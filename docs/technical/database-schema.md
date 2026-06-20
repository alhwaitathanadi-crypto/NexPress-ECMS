# Database Schema Design (PostgreSQL / TypeORM)

يعرض هذا المستند التصميم المبدئي لقاعدة البيانات، بما في ذلك الجداول، العلاقات، والمقاييس (Indexes).

## 1. Users, Roles & Permissions (المستخدمون، الأدوار والصلاحيات)
- **`Role` Table**:
  - `id` (UUID, PK)
  - `name` (String, Unique) - *(e.g. 'ADMIN', 'EDITOR', 'SEO_SPECIALIST')*
  - `description` (String, Nullable)
  - **Relations**: Many-to-many with `Permission`.

- **`Permission` Table**:
  - `id` (UUID, PK)
  - `name` (String, Unique) - *(e.g. 'CREATE_ARTICLE', 'PUBLISH_ARTICLE')*
  - `description` (String, Nullable)

- **`User` Table**:
  - `id` (UUID, PK)
  - `email` (String, Unique)
  - `password_hash` (String)
  - `role_id` (UUID, FK -> Role)
  - `first_name`, `last_name` (String)
  - `created_at`, `updated_at` (Timestamps)
  - **Relations**: 1-to-many with `Article` (Author), Many-to-1 with `Role`.

## 2. Articles (المقالات)
- **`Article` Table**:
  - `id` (UUID, PK)
  - `title` (String)
  - `slug` (String, Unique)
  - `content` (Text)
  - `excerpt` (String, Nullable)
  - `status` (Enum: 'DRAFT', 'PENDING_REVIEW', 'APPROVED', 'PUBLISHED', 'REJECTED')
  - `author_id` (UUID, FK -> User)
  - `ai_metadata` (JSONB) - *لتخزين نتيجة تحليل الـ AI للمقال، والكلمات المفتاحية.*
  - `published_at` (Timestamp, Nullable)
  - `created_at`, `updated_at` (Timestamps)
  - **Indexes**: `(status)`, `(author_id)`, `(slug)`.
  - **Relations**: 1-to-many with `Asset`, `ArticleVersion`.

## 3. Article Versions / Revisions (النسخ المتعددة)
- **`ArticleRevision` Table**:
  - `id` (UUID, PK)
  - `article_id` (UUID, FK -> Article)
  - `title` (String)
  - `content` (Text)
  - `excerpt` (String, Nullable)
  - `author_id` (UUID, FK -> User)
  - `created_at` (Timestamp)

## 4. Assets / Media (الأصول والوسائط)
- **`Asset` Table**:
  - `id` (UUID, PK)
  - `filename` (String)
  - `url` (String)
  - `mimeType` (String)
  - `size` (Number)
  - `altText` (String, Nullable)
  - `uploader_id` (UUID, FK -> User)
  - `created_at` (Timestamp)
  - **Indexes**: `(uploader_id)`.

## 5. Notifications (الإشعارات)
- **`Notification` Table**:
  - `id` (UUID, PK)
  - `user_id` (UUID, FK -> User)
  - `message` (String)
  - `type` (String) - *(e.g. 'REVIEW_REQUEST', 'ARTICLE_PUBLISHED')*
  - `is_read` (Boolean, Default: false)
  - `created_at` (Timestamp)
  - **Indexes**: `(user_id, is_read)`.

## 6. WordPress Sync / Publishing Integration
- **`WpSyncLog` Table**:
  - `id` (UUID, PK)
  - `article_id` (UUID, FK -> Article)
  - `wp_post_id` (Integer)
  - `status` (Enum: 'SUCCESS', 'FAILED')
  - `error_message` (Text, Nullable)
  - `synced_at` (Timestamp)

## 7. Audit Log / Activity Log (سجل العمليات)
- **`AuditLog` Table**:
  - `id` (UUID, PK)
  - `user_id` (UUID, FK -> User, Nullable) - *المستخدم المنفذ للعملية*
  - `action` (String) - *(e.g. 'ARTICLE_PUBLISHED', 'USER_DELETED')*
  - `entity_type` (String) - *(e.g. 'ARTICLE', 'USER')*
  - `entity_id` (UUID, Nullable)
  - `old_values` (JSONB, Nullable)
  - `new_values` (JSONB, Nullable)
  - `ip_address` (String, Nullable)
  - `created_at` (Timestamp)
  - **Indexes**: `(entity_type, entity_id)`, `(user_id)`.

## 8. Taxonomy & Tagging (التصنيفات والوسوم)
- **`Category` Table**:
  - `id` (UUID, PK)
  - `name` (String)
  - `slug` (String, Unique)
  - `color` (String)
  - `description` (Text, Nullable)

- **`Tag` Table**:
  - `id` (UUID, PK)
  - `name` (String)
  - `slug` (String, Unique)
  - **Relations**: Many-to-many with `Article` via `article_tags` join table.

## 9. Newsletter System (النشرات البريدية)
- **`Subscriber` Table**:
  - `id` (UUID, PK)
  - `email` (String, Unique)
  - `isActive` (Boolean)
  - `subscribedAt` (Timestamp)

- **`NewsletterCampaign` Table**:
  - `id` (UUID, PK)
  - `subject` (String)
  - `content` (Text)
  - `status` (Enum: DRAFT, SCHEDULED, SENDING, SENT, FAILED)
  - `author_id` (UUID, FK -> User)
  - `sentCount` (Integer)
  - `sentAt` (Timestamp, Nullable)
  - `scheduledFor` (Timestamp, Nullable)
