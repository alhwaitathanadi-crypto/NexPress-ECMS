# Global Design Policy & UI Tokens

This document defines the unified visual language for the News Dashboard project across Web (Next.js) and Mobile (Expo).

## 1. Typography (Arabic & English)

### Web (Tailwind CSS)
- **Primary Font**: `Tajawal` (for Arabic), `Roboto` (for English/General).
- **Page Title (H1)**: `text-3xl font-bold tracking-tight text-foreground transition-all duration-300`
- **Page Subtitle (P)**: `text-muted-foreground mt-2 text-sm md:text-base leading-relaxed max-w-2xl`
- **Section Heading**: `text-xl font-bold text-foreground`
- **Card Title**: `text-lg font-semibold leading-tight`

### Mobile (React Native Style)
- **Primary Font**: System Default (San Francisco/Roboto).
- **Page Title**: `fontSize: 28, fontWeight: '900', color: colors.text, textAlign: 'right' (Arabic)`
- **Page Subtitle**: `fontSize: 14, color: colors.textMuted, marginTop: 4, textAlign: 'right' (Arabic), lineHeight: 22`

## 2. Colors (Dark Mode Premium)

- **Background**: `#0f172a` (Slate 950)
- **Surface/Card**: `#1e293b` (Slate 800) with subtle border `rgba(255, 255, 255, 0.05)`
- **Primary**: `#38bdf8` (Sky 400)
- **Secondary**: `#6366f1` (Indigo 500)
- **Muted**: `#94a3b8` (Slate 400)

## 3. Spacing & Layout

- **Page Header Margin Bottom**: `mb-8` (Web), `marginBottom: 24` (Mobile)
- **Grid Gap**: `gap-6` (Web), `gap: 16` (Mobile)
- **Container Padding**: `p-6` (Web), `padding: 20` (Mobile)

## 4. Components Standards

### Page Header
Every page must use the unified `PageHeader` component which includes:
1.  **Title**: Consistent size and weight.
2.  **Subtitle**: Optional, helps with context.
3.  **Actions**: (Optional) Right-aligned buttons (Web) or top-right icons (Mobile).
4.  **Breadcrumbs**: (Optional) For nested navigation.
