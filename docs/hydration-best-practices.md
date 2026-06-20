# Hydration Best Practices

Following these rules will help avoid React hydration errors and maintain UI consistency between server and client.

## 1. Accessing Browser APIs
Any value that depends on Browser-only APIs (e.g., `window`, `localStorage`, `document`) must be handled after the component is mounted on the client.

```tsx
// ✅ Correct approach
const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

if (!mounted) {
  return <Skeleton />; // Or null
}
```

## 2. Handling Dates & Times
Dates rendered on the server can differ from those on the client due to timezone differences or simple timing offsets. Always use `useEffect` for dynamic date strings.

```tsx
// ✅ Correct approach
const [date, setDate] = useState('');

useEffect(() => {
  setDate(new Date().toLocaleDateString());
}, []);
```

## 3. Link Nesting Rules
HTML does not allow nested interactive elements.
- **❌ DO NOT** place a `<Link>` inside another `<Link>`.
- **❌ DO NOT** place an `<a>` inside another `<a>`.

If you need a "whole card" link with nested links (like an author profile):
- **✅ Use a `div` wrapper** for the card and `router.push` for navigation.
- **✅ Use `e.stopPropagation()`** on the nested links to prevent triggering the parent navigation.

## 4. `suppressHydrationWarning`
Only use `suppressHydrationWarning` as a last resort on specific elements that are intentionally different (like a timestamp from a database that might vary by a few milliseconds).
- **✅ DO NOT** apply it globally to large sections of the UI.
- **✅ DO NOT** use it as a "fix" for structural HTML errors.

## 5. Script Management & Theme Initialization
How you load scripts is critical for avoiding flashes of unstyled content (FOUC) and hydration errors.

- **✅ For Theme Initialization**: Use a raw `<script>` tag with `dangerouslySetInnerHTML` directly inside the `<head>`. This ensures the script executes before the first paint and avoids the "Encountered a script tag" warning from `next/script` in certain contexts.
- **✅ For Third-party Scripts**: Use the standard `next/script` component for analytics, widgets, etc. Place these outside the `<head>` (usually before the closing `</body>`) and use `strategy="afterInteractive"`.

```tsx
<head>
  <script
    dangerouslySetInnerHTML={{
      __html: `(function() { ... })();`
    }}
  />
</head>
```

## 6. Globalization (next-intl)
When using `next-intl` in the Root Layout, ensure the locale and text direction are derived consistently to prevent hydration mismatches during rapid locale switching.

```tsx
import { getLocale } from 'next-intl/server';

export default async function RootLayout() {
  const locale = await getLocale();
  const isRtl = ['ar', 'he', 'fa'].includes(locale);

  return (
    <html lang={locale} dir={isRtl ? "rtl" : "ltr"} suppressHydrationWarning>
      ...
    </html>
  );
}
```

## 7. Type Safety vs. `any`
Avoid using `any` or `any[]` for data that transitions from server to client. Hydration errors often occur when the server-provided data structure doesn't match the client-side expectations, and `any` hides these mismatches.

- **✅ Define Interfaces**: Always create and use strict TypeScript interfaces for your domain entities (e.g., `Article`, `User`).
- **✅ Consistency**: Ensure the `useWidgetData` or fetching hooks use these generic types to catch misaligned data shapes early.

```tsx
// ✅ Correct approach
const { data } = useWidgetData<Article[]>({ ... });
```
