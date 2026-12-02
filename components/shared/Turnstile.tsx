'use client';

import React, { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement | string,
        params: {
          sitekey: string;
          callback?: (token: string) => void;
          'error-callback'?: (code?: string) => void;
          'expired-callback'?: () => void;
          theme?: 'light' | 'dark' | 'auto';
          size?: 'normal' | 'compact' | 'flexible';
        }
      ) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
    onloadTurnstileCallback?: () => void;
  }
}

interface TurnstileProps {
  onVerify: (token: string) => void;
  onError?: (errorCode?: string) => void;
  onExpire?: () => void;
  theme?: 'light' | 'dark' | 'auto';
  className?: string;
}

const DEFAULT_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAAFLziAlI8W3lPj3O';

export function Turnstile({
  onVerify,
  onError,
  onExpire,
  theme = 'auto',
  className = '',
}: TurnstileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [loaded, setLoaded] = useState(
    () => typeof window !== 'undefined' && Boolean(window.turnstile),
  );

  // Keep latest callbacks in refs so parent form re-renders (e.g. typing in inputs
  // or storing turnstileToken in state) NEVER destroy and re-render the widget!
  const onVerifyRef = useRef(onVerify);
  const onErrorRef = useRef(onError);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onVerifyRef.current = onVerify;
    onErrorRef.current = onError;
    onExpireRef.current = onExpire;
  }, [onVerify, onError, onExpire]);

  useEffect(() => {
    if (typeof window === 'undefined' || window.turnstile) return;

    const SCRIPT_ID = 'cf-turnstile-script';
    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;

    if (!script) {
      script = document.createElement('script');
      script.id = SCRIPT_ID;
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    let settled = false;
    const cleanupTimers = () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };

    const checkReady = () => {
      if (window.turnstile) {
        settled = true;
        cleanupTimers();
        setLoaded(true);
        return true;
      }
      return false;
    };

    const handleLoadError = () => {
      if (settled || window.turnstile) return;
      settled = true;
      cleanupTimers();
      onErrorRef.current?.('script-load-failed');
    };

    script.addEventListener('load', checkReady);
    script.addEventListener('error', handleLoadError);

    // Fallback poll in case the script load event already fired before listener attached
    const interval = window.setInterval(() => {
      checkReady();
    }, 100);

    // Unblock forms if Turnstile CDN is blocked by an adblocker or times out
    const timeout = window.setTimeout(() => {
      if (!window.turnstile) {
        handleLoadError();
      }
    }, 8000);

    return () => {
      settled = true;
      if (script) {
        script.removeEventListener('load', checkReady);
        script.removeEventListener('error', handleLoadError);
      }
      cleanupTimers();
    };
  }, []);

  useEffect(() => {
    if (!loaded || !containerRef.current || !window.turnstile) return;

    // Avoid duplicate render if already mounted
    if (widgetIdRef.current !== null) {
      return;
    }

    try {
      const id = window.turnstile.render(containerRef.current, {
        sitekey: DEFAULT_SITE_KEY,
        callback: (token: string) => {
          onVerifyRef.current(token);
        },
        'error-callback': (code?: string) => {
          if (onErrorRef.current) onErrorRef.current(code);
        },
        'expired-callback': () => {
          if (onExpireRef.current) onExpireRef.current();
          if (widgetIdRef.current !== null && window.turnstile) {
            try {
              window.turnstile.reset(widgetIdRef.current);
            } catch {
              // Ignore
            }
          }
        },
        theme,
        size: 'flexible',
      });
      widgetIdRef.current = id;
    } catch {
      // Graceful fallback
    }

    return () => {
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [loaded, theme]);

  return (
    <div
      ref={containerRef}
      className={`min-h-[65px] flex items-center justify-center my-2 ${className}`}
      data-testid="turnstile-container"
    />
  );
}

export default Turnstile;
