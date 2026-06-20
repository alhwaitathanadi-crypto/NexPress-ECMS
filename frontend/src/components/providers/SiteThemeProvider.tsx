"use client";

import React, { ReactNode } from 'react';

import { useSite } from '@/context/SiteContext';

export function SiteThemeProvider({ children }: { children: ReactNode }) {
  const { site, loading } = useSite();

  if (loading || !site) return <>{children}</>;

  const { settings, logo } = site;
  const primaryColor = settings?.primaryColor || '#2563eb'; // Default Blue
  const secondaryColor = settings?.secondaryColor || '#64748b';
  const fontFamily = settings?.fontFamily || 'Inter';
  const customCSS = settings?.customCSS || '';

  // Google Font Import Logic
  const fontUrl = fontFamily === 'Cairo' 
    ? 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap'
    : fontFamily === 'Tajawal'
    ? 'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;900&display=swap'
    : fontFamily === 'Almarai'
    ? 'https://fonts.googleapis.com/css2?family=Almarai:wght@400;700;800&display=swap'
    : fontFamily === 'IBM Plex Arabic'
    ? 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;700&display=swap'
    : 'https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap';

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --primary: ${primaryColor};
          --brand-primary: ${primaryColor};
          --brand-secondary: ${secondaryColor};
          --font-family: '${fontFamily}', sans-serif;
          --site-logo: url(${logo || ''});
        }
        
        body {
          font-family: var(--font-family);
        }

        /* Enterprise Custom CSS injection */
        ${customCSS}
      `}} />
      
      {/* Font Injection */}
      <link href={fontUrl} rel="stylesheet" />
      
      {children}
    </>
  );
}
