'use client';

import { useEffect } from 'react';

declare global {
  interface Window {
    merchantwidget?: {
      start: (config: { merchant_id: number; position?: string; region?: string }) => void;
    };
  }
}

/**
 * Loads the ad pixels (Meta, Pinterest) and the Google Customer Reviews badge
 * on the visitor's first interaction, or a few seconds after the page has
 * loaded, whichever comes first.
 *
 * Why (Dec 2026 speed pass): these three cost more main-thread time than all
 * of our own JS (~1 s of CPU on PageSpeed's mobile run) and landed before the
 * blog post's LCP text, so PageSpeed charged them to LCP.
 *
 * Nothing is lost by waiting: app/layout.tsx defines `fbq` and `pintrk` as
 * queue stubs in <head> (init + PageView queued there), so every event fired
 * before the libraries arrive is replayed when they load. Leads also reach
 * Meta through the server-side Conversions API.
 */
const FALLBACK_DELAY_MS = 4000;
const TRIGGER_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'scroll', 'mousemove'] as const;

function injectScript(src: string, onLoad?: () => void) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement('script');
  s.src = src;
  s.async = true;
  if (onLoad) s.onload = onLoad;
  document.head.appendChild(s);
}

function loadAll() {
  injectScript('https://connect.facebook.net/en_US/fbevents.js');
  injectScript('https://s.pinimg.com/ct/core.js');
  // Seller badge, bottom-left so it clears the sticky buy bar and chat widgets.
  injectScript('https://www.gstatic.com/shopping/merchant/merchantwidget.js', () => {
    window.merchantwidget?.start({ merchant_id: 5778587597, position: 'BOTTOM_LEFT', region: 'US' });
  });
}

export default function DeferredThirdParty() {
  useEffect(() => {
    let done = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const fire = () => {
      if (done) return;
      done = true;
      cleanup();
      loadAll();
    };
    const startTimer = () => {
      timer = setTimeout(fire, FALLBACK_DELAY_MS);
    };
    const cleanup = () => {
      TRIGGER_EVENTS.forEach((e) => window.removeEventListener(e, fire));
      window.removeEventListener('load', startTimer);
      if (timer) clearTimeout(timer);
    };

    TRIGGER_EVENTS.forEach((e) => window.addEventListener(e, fire, { once: true, passive: true }));
    if (document.readyState === 'complete') startTimer();
    else window.addEventListener('load', startTimer, { once: true });

    return cleanup;
  }, []);

  return null;
}
