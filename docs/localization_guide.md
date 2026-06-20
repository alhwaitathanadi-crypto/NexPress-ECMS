# Localization & RTL Guide

The News Dashboard is a fully localized platform supporting Arabic (RTL) and English (LTR). This guide explains how to maintain and extend the localization system.

## 1. Adding New Translations

We use `next-intl` on Web and a similar pattern on Mobile.

### 1.1 Web Translation Files
Files are located in `frontend/messages/`:
- `ar.json` (Arabic)
- `en.json` (English)

**Rule**: Every key added to `ar.json` MUST be added to `en.json` to avoid fallback errors.

### 1.2 Usage in Code
```tsx
import { useTranslations } from 'next-intl';

const t = useTranslations('Articles');
return <p>{t('newArticle')}</p>;
```

## 2. The English Numerals Policy

**CRITICAL**: Following the project-wide design policy, we use English numerals (1, 2, 3) in BOTH Arabic and English contexts.

- **Bad**: "لديك ٣ مقالات جديدة"
- **Good**: "لديك 3 مقالات جديدة"

This ensures numerical consistency across data charts, dates, and counters.

## 3. RTL Layout Standards

### 3.1 Logical Properties
Where possible, use logical CSS properties that adapt to directionality:
- `padding-inline-start` instead of `padding-left`.
- `margin-inline-end` instead of `margin-right`.

### 3.2 Flex & Grid
In Tailwind or CSS, avoid `flex-row-reverse`. Let the `dir="rtl"` attribute on the `<html>` or `<body>` tag handle the native flex direction where possible.

### 3.3 Icon Direction
Icons that indicate direction (e.g., arrows) should be flipped in RTL mode:
```tsx
const isRtl = useIsRtl();
return <ArrowRight className={isRtl ? 'rotate-180' : ''} />;
```

## 4. Hydration & Performance — الهيدريشن والأداء
When handling localization in Next.js App Router:
1.  **Strict Validation**: The `i18n/request.ts` file now validates locales and prevents redundant loading of the default Arabic messages if they are already the resolved locale.
2.  **Deep Merging**: Translations are deep-merged to ensure fallbacks work across nested keys without losing data.
3.  **Theme Injection**: Theme detection scripts are injected via a raw `script` tag in `layout.tsx` to prevent hydration mismatches and "flicker" on RTL/LTR transitions.

## 5. Testing Localization — اختبار الترجمة
1.  **Toggle**: Use the language switcher in the header to verify both modes.
2.  **Linting**: Run `npm run lint` to ensure all translation keys are correctly mapped.
3.  **Numbers**: Ensure all dynamic counts (views, dates, id's) appear as English numerals (1-9).
