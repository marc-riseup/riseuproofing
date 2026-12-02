'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { ClipboardEvent, FocusEvent, KeyboardEvent, PointerEvent } from 'react';

export interface FormInteractionTelemetry {
  trustedPointerEvents: number;
  trustedKeyEvents: number;
  focusTransitions: number;
  pasteCount: number;
  viewportWidth: number;
}

export type TelemetryEventKind = 'pointer' | 'key' | 'focus' | 'paste';
export interface FormSecurityPayload { formToken: string; telemetry: FormInteractionTelemetry; }

export const TURNSTILE_CONFIGURED = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

const toWidth = (w?: number) => (w !== undefined && Number.isFinite(w) && w > 0 ? Math.round(w) : 0);

export function createInitialTelemetry(viewportWidth = 0): FormInteractionTelemetry {
  return { trustedPointerEvents: 0, trustedKeyEvents: 0, focusTransitions: 0, pasteCount: 0, viewportWidth: toWidth(viewportWidth) };
}

export function recordTrustedInteraction(
  current: FormInteractionTelemetry,
  kind: TelemetryEventKind,
  isTrusted: boolean,
  viewportWidth?: number,
): FormInteractionTelemetry {
  if (!isTrusted) return current;
  return {
    trustedPointerEvents: current.trustedPointerEvents + (kind === 'pointer' ? 1 : 0),
    trustedKeyEvents: current.trustedKeyEvents + (kind === 'key' ? 1 : 0),
    focusTransitions: current.focusTransitions + (kind === 'focus' ? 1 : 0),
    pasteCount: current.pasteCount + (kind === 'paste' ? 1 : 0),
    viewportWidth: toWidth(viewportWidth) || current.viewportWidth,
  };
}

export async function fetchPublicFormToken(formId: string): Promise<string> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return '';
  try {
    const res = await fetch(`/api/public/form-token?form_id=${encodeURIComponent(formId)}`, {
      method: 'GET', credentials: 'same-origin', cache: 'no-store',
    });
    if (!res.ok) return '';
    const data = (await res.json()) as { formToken?: unknown };
    return typeof data?.formToken === 'string' ? data.formToken : '';
  } catch {
    return '';
  }
}

export function useFormSecurity(formId: string) {
  const tokenRef = useRef('');
  const inflightRef = useRef<Promise<string> | null>(null);
  const genRef = useRef(0);
  const retriedRef = useRef(false);
  const telemetryRef = useRef<FormInteractionTelemetry>(createInitialTelemetry());

  const loadToken = useCallback((): Promise<string> => {
    if (tokenRef.current) return Promise.resolve(tokenRef.current);
    if (inflightRef.current) return inflightRef.current;
    const gen = ++genRef.current;
    const req = fetchPublicFormToken(formId).then((token) => {
      if (gen === genRef.current && token) tokenRef.current = token;
      if (inflightRef.current === req) inflightRef.current = null;
      return gen === genRef.current ? tokenRef.current || token : '';
    });
    inflightRef.current = req;
    return req;
  }, [formId]);

  useEffect(() => {
    if (typeof window !== 'undefined') telemetryRef.current = createInitialTelemetry(window.innerWidth);
    void loadToken();
  }, [loadToken]);

  const record = useCallback((kind: TelemetryEventKind, isTrusted: boolean) => {
    const width = typeof window !== 'undefined' ? window.innerWidth : undefined;
    telemetryRef.current = recordTrustedInteraction(telemetryRef.current, kind, isTrusted, width);
    if (isTrusted && !tokenRef.current && !retriedRef.current) {
      retriedRef.current = true;
      void loadToken();
    }
  }, [loadToken]);

  const ensureFormToken = useCallback(async (): Promise<string> => {
    return tokenRef.current || loadToken();
  }, [loadToken]);

  const resetFormToken = useCallback(() => {
    tokenRef.current = '';
    retriedRef.current = false;
    inflightRef.current = null;
    genRef.current += 1;
    void loadToken();
  }, [loadToken]);

  const getSecurityPayload = useCallback((): FormSecurityPayload => {
    const width = typeof window !== 'undefined' ? toWidth(window.innerWidth) : 0;
    return { formToken: tokenRef.current, telemetry: { ...telemetryRef.current, viewportWidth: width || telemetryRef.current.viewportWidth } };
  }, []);

  const securityHandlers = useMemo(() => ({
    onPointerDownCapture: (e: PointerEvent) => record('pointer', e.isTrusted === true),
    onKeyDownCapture: (e: KeyboardEvent) => record('key', e.isTrusted === true),
    onFocusCapture: (e: FocusEvent) => record('focus', e.isTrusted === true),
    onPasteCapture: (e: ClipboardEvent) => record('paste', e.isTrusted === true),
  }), [record]);

  return { ensureFormToken, getSecurityPayload, resetFormToken, securityHandlers };
}
