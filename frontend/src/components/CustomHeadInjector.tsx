"use client";

import { useEffect } from 'react';

/**
 * Safely injects raw HTML into the document head after hydration.
 * This avoids "Whitespace text nodes cannot be a child of <head>" 
 * and SSR mismatch errors in Next.js App Router.
 */
export default function CustomHeadInjector({ html }: { html: string }) {
  useEffect(() => {
    if (!html) return;

    try {
      const container = document.createElement('div');
      container.innerHTML = html;
      
      const nodes = Array.from(container.childNodes);
      nodes.forEach(node => {
        // Simple check to avoid duplicate injections during HMR
        const isScript = node.nodeName === 'SCRIPT';
        const id = isScript ? (node as HTMLScriptElement).id : null;
        
        if (id && document.getElementById(id)) return;
        
        document.head.appendChild(node.cloneNode(true));
      });
    } catch (e) {
      console.error('Failed to inject custom head code:', e);
    }
  }, [html]);

  return null;
}
