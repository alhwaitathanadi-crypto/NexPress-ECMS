'use client';

import { useReportWebVitals } from 'next/web-vitals';

/**
 * WebVitals: Monitors Core Web Vitals and logs them to the console.
 * In production, this can be extended to send data to an analytics endpoint.
 */
export function WebVitals() {
  useReportWebVitals((metric) => {
    // Standard metric logging
    // For local development, this helps identify performance regressions
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    if (isDevelopment) {
      /* eslint-disable no-console */
      console.group(`⚡️ Web Vital: ${metric.name}`);
      console.log('Value:', metric.value);
      console.log('Rating:', metric.rating); // 'good', 'needs-improvement', or 'poor'
      console.log('ID:', metric.id);
      console.groupEnd();
      /* eslint-enable no-console */
    }

    // Example: Push to a data layer or analytics service
    // if (window.gtag) {
    //   window.gtag('event', metric.name, {
    //     value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
    //     event_label: metric.id,
    //     non_interaction: true,
    //   });
    // }
  });

  return null;
}
