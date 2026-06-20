# Architecture Overview
## نظرة عامة على المعمارية

This document describes the high-level architecture of the **NexPress** ecosystem, including the core components, data flow, and external integrations.
يصف هذا المستند المعمارية عالية المستوى لنظام **NexPress**، بما في ذلك المكونات الأساسية وتدفق البيانات والتكاملات الخارجية.

## 1. System Architecture — معمارية النظام

The project is built as a unified monorepo containing three main platforms and a shared backend.
تم بناء المشروع كـ Monorepo موحد يحتوي على ثلاث منصات رئيسية وخلفية برمجية (Backend) مشتركة.

```mermaid
graph TD
    User((Editor / Admin)) --> Web[Next.js Dashboard]
    User --> Mobile[Expo React Native App]
    
    Web --> API[NestJS Backend API]
    Mobile --> API
    
    API --> DB[(PostgreSQL Database)]
    API --> Cache[(Redis Cache)]
    
    subgraph External Services
        API --> OpenAI[OpenAI API]
        API --> Gemini[Google Gemini API]
        API --> Serp[SerpApi / Trends]
        API --> X[X / Twitter API]
    end
```

## 2. Core Components — المكونات الأساسية

### 2.1 Backend (NestJS)
- **Role (الدور)**: Centralized API and business logic.
- **Key Modules (الوحدات الرئيسية)**:
    - `ArticlesModule`: Core CMS functionality. (إدارة المقالات)
    - `SettingsModule`: Global and Site-specific configuration. (الإعدادات العامة والموقعية)
    - `TrendsModule`: Hourly cron jobs for real-time news monitoring. (مراقبة الأخبار والترندات)
    - `AuthModule`: Dynamic RBAC security using Role & Permission entities. (الأمان والصلاحيات الديناميكية)

### 2.2 Frontend (Next.js)
- **Role (الدور)**: Professional web dashboard for desktop editors.
- **Features (المميزات)**: Next.js 16 (App Router), React 19, Tailwind CSS, `next-intl` (Server-side locale), Recharts.
- **Standards (المعايير)**: Strict TypeScript (No `any`), Robust Hydration Strategy, Raw Head Scripts for Theme (FOUC prevention).

### 2.3 Mobile (React Native / Expo)
- **Role (الدور)**: On-the-go editorial and monitoring tool.
- **Features (المميزات)**: Native navigation, shared API service, Real-time trend notifications.

## 3. Data Flow — تدفق البيانات

### 3.1 Article Lifecycle — دورة حياة المقال
1.  **Creation (إنشاء)**: Editor creates a draft on Web or Mobile.
2.  **AI Analysis (تحليل AI)**: AI Assistant suggests tags, sentiment, and SEO.
3.  **Review (مراجعة)**: Chief Editor approves the content.
4.  **Publication (نشر)**: Article goes live on the public site and is optionally shared on social media.

### 3.2 Trend Monitoring — مراقبة الترندات
1.  **Fetch (جلب)**: Cron job triggers every hour to fetch trends from X and Google.
2.  **Process (معالجة)**: Gemini AI generates 3 article hooks per trend.
3.  **Display (عرض)**: Trends appear in the "Trending Now" widget for immediate action.

## 4. Technology Stack Summary — ملخص التقنيات

| Layer (الطبقة) | Technology (التقنية) |
| :--- | :--- |
| **Language** | TypeScript |
| **Backend** | NestJS, TypeORM |
| **Frontend** | Next.js (App Router) |
| **Mobile** | React Native (Expo) |
| **Database** | PostgreSQL |
| **Cache (التخزين المؤقت)** | Redis |
| **Styling** | Tailwind CSS / Vanilla CSS |
| **Localization** | next-intl |
