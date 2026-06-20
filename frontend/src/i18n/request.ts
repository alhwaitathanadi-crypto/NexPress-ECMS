import { getRequestConfig } from 'next-intl/server';

import { routing } from './routing';

export default getRequestConfig(async ({ locale }) => {
  // Validate locale or fallback to default
  const resolvedLocale = (routing.locales.includes(locale as any) 
    ? locale 
    : routing.defaultLocale) as string;

  // Always load base (Arabic) as the primary fallthrough source
  const defaultMessages = (await import(`../../messages/${routing.defaultLocale}.json`)).default;

  // Efficiency: If resolved is already Arabic, don't import/merge again
  if (resolvedLocale === routing.defaultLocale) {
    return {
      locale: routing.defaultLocale,
      messages: defaultMessages,
      ...configOptions
    };
  }

  // Load requested locale messages
  let localeMessages = {};
  try {
    localeMessages = (await import(`../../messages/${resolvedLocale}.json`)).default;
  } catch {
    console.warn(`⚠️ Locale failed: ${resolvedLocale}, using ${routing.defaultLocale}`);
  }

  // Merge: Requested overrides Default (Fallback)
  const messages = deepMerge(defaultMessages, localeMessages);

  return {
    locale: resolvedLocale,
    messages,
    ...configOptions
  };
});

const configOptions = {
  onError(error: unknown) {
    const err = error as { code?: string; message?: string };
    if (err.code === 'MISSING_MESSAGE') {
      console.warn(`⚠️ Missing translation: ${err.message}`);
    } else {
      console.error(error);
    }
  },
  getMessageFallback({ namespace, key }: { namespace?: string; key: string }) {
    const fullKey = [namespace, key].filter(Boolean).join('.');
    return formatKeyAsLabel(fullKey);
  }
};

/**
 * deepMerge: Layered merge where 'overrides' replace 'defaults'
 */
function deepMerge(
  defaults: Record<string, unknown>,
  overrides: Record<string, unknown>
): Record<string, unknown> {
  const result = { ...defaults };
  for (const key of Object.keys(overrides)) {
    const val = overrides[key];
    const def = defaults[key];
    if (val && typeof val === 'object' && !Array.isArray(val) && def && typeof def === 'object') {
      result[key] = deepMerge(def as Record<string, unknown>, val as Record<string, unknown>);
    } else {
      result[key] = val;
    }
  }
  return result;
}

function formatKeyAsLabel(key: string): string {
  const lastPart = key.split('.').pop() || key;
  return lastPart
    .replace(/[-_]/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
