import type { Metadata } from "next";
import { Tajawal, Inter } from "next/font/google";
import "@/styles/globals.css";
import { headers } from 'next/headers';
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from 'next-intl';
import { hasLocale } from 'next-intl';
import { getMessages } from 'next-intl/server';

import { WebVitals } from '@/components/common/WebVitals';
import QueryProvider from '@/components/providers/QueryProvider';
import { SiteThemeProvider } from '@/components/providers/SiteThemeProvider';
import { AuthProvider } from '@/context/AuthContext';
import { SiteProvider } from '@/context/SiteContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { UIProvider } from '@/context/UIContext';
import { routing } from '@/i18n/routing';

const inter = Inter({ 
  subsets: ["latin"], 
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-inter" 
});
const tajawal = Tajawal({ 
  subsets: ["arabic"], 
  weight: ["200", "300", "400", "500", "700", "800", "900"],
  variable: "--font-tajawal"
});

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const headerList = await headers();
  const host = headerList.get('host') || 'nexpress.io';

  // Attempt to fetch brand for metadata
  let title = "NexPress AI Dashboard";
  let description = "AI-powered editorial management for modern newsrooms";
  
  try {
    const res = await fetch(`${API_BASE}/sites/lookup?domain=${host}`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const site = await res.json();
      title = site.name || title;
      description = site.description || description;
    }
  } catch (e) {}

  return {
    title: {
      default: title,
      template: `%s | ${title}`,
    },
    description,
    metadataBase: new URL(process.env.FRONTEND_URL || `https://${host}`),
    alternates: {
      canonical: '/',
      languages: {
        'ar': '/ar',
        'en': '/en',
      },
    },
    openGraph: {
      title,
      description,
      type: 'website',
      siteName: title,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    manifest: "/manifest.json",
  };
}

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const headerList = await headers();
  const host = headerList.get('host') || 'localhost:3000';

  // Fetch site branding
  let branding = { primaryColor: '#0ea5e9', logo: null };
  
  try {
    const res = await fetch(`${API_BASE}/sites/lookup?domain=${host}`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const site = await res.json();
      if (site.settings) {
        branding = { 
          primaryColor: site.settings.primaryColor || '#0ea5e9', 
          logo: site.logo || site.settings.logoUrl || null 
        };
      }
    }
  } catch (error) {
    console.error('Failed to fetch site branding:', error);
  }

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages({ locale });
  const isRtl = ['ar', 'he', 'fa'].includes(locale);

  return (
    <html lang={locale} dir={isRtl ? "rtl" : "ltr"} suppressHydrationWarning>
      <head />
      <body 
        className={`${inter.variable} ${tajawal.variable} font-sans antialiased`} 
        suppressHydrationWarning
        style={{
          // @ts-ignore
          '--primary-color': branding.primaryColor,
          '--site-logo': branding.logo ? `url(${branding.logo})` : 'none',
        }}
      >
        <WebVitals />
        <NextIntlClientProvider messages={messages} locale={locale}>
          <SiteProvider>
            <SiteThemeProvider>
              <ThemeProvider>
                <QueryProvider>
                  <AuthProvider>
                    <UIProvider>
                      <ToastProvider>
                        {children}
                      </ToastProvider>
                    </UIProvider>
                  </AuthProvider>
                </QueryProvider>
              </ThemeProvider>
            </SiteThemeProvider>
          </SiteProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
