import test from 'node:test';
import assert from 'node:assert/strict';
import { getPageAttribution, submitLead, trackGoogleInquiry, type PageAttribution } from '../ballpark.ts';

const SAMPLE_ATTRIBUTION: PageAttribution = {
  visitorId: 'vis_123',
  sessionId: 'sess_456',
  firstTouch: {
    utmSource: 'google',
    utmMedium: 'organic',
    utmCampaign: 'gbp_oceanside',
    utmContent: null,
    utmTerm: null,
    clickId: null,
    clickIdType: null,
    landingPage: '/?utm_source=google&utm_medium=organic&utm_campaign=gbp_oceanside',
    referrer: 'https://www.google.com/',
    capturedAt: '2026-12-01T10:00:00.000Z',
  },
  lastTouch: {
    utmSource: 'google',
    utmMedium: 'cpc',
    utmCampaign: 'sd_roof_replacement_2026',
    utmContent: 'hero_cta',
    utmTerm: 'roof replacement san diego',
    clickId: 'gclid_abc123',
    clickIdType: 'gclid',
    landingPage: '/?utm_source=google&utm_medium=cpc&utm_campaign=sd_roof_replacement_2026&gclid=gclid_abc123',
    referrer: 'https://www.google.com/',
    capturedAt: '2026-12-02T01:55:00.000Z',
  },
};

function withMockBrowser(
  attribution: PageAttribution | (() => PageAttribution),
  fn: (conversions: Array<{ eventName: string; params?: Record<string, unknown> }>) => Promise<void>,
) {
  const originalWindow = globalThis.window;
  const conversions: Array<{ eventName: string; params?: Record<string, unknown> }> = [];
  const mockWindow = {
    __ruGetAttribution: typeof attribution === 'function' ? attribution : () => attribution,
    __ruTrackGoogleEvent: (
      eventName: string,
      params?: Record<string, string | number | boolean | undefined>,
    ) => {
      conversions.push({ eventName, params });
    },
  };
  Object.defineProperty(globalThis, 'window', {
    value: mockWindow,
    configurable: true,
    writable: true,
  });
  return fn(conversions).finally(() => {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      Object.defineProperty(globalThis, 'window', {
        value: originalWindow,
        configurable: true,
        writable: true,
      });
    }
  });
}

test('submitLead forwards attribution and reports an unclassified receipt once as a Google inquiry', async () => {
  const originalFetch = globalThis.fetch;
  let capturedBody: Record<string, unknown> | null = null;

  globalThis.fetch = (async (_input: string | URL | Request, init?: RequestInit) => {
    capturedBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
    return new Response(JSON.stringify({ ok: true, submissionId: 'receipt-test', status: 'received' }), { status: 201 });
  }) as typeof fetch;

  try {
    await withMockBrowser(SAMPLE_ATTRIBUTION, async (conversions) => {
      const result = await submitLead({
        service: 'replacement',
        size: '1500-2500',
        zip: '92054',
        name: 'Jordan Miles',
        phone: '(760) 555-0144',
        low: 12000,
        high: 18000,
        submissionKey: '8aa901c6-99bf-48c7-9542-c1e14a3e2ef5',
      });

      assert.deepEqual(result, { ok: true, submissionId: 'receipt-test', status: 'received' });
      assert.ok(capturedBody);
      assert.deepEqual(capturedBody['attribution'], SAMPLE_ATTRIBUTION);
      trackGoogleInquiry(result.submissionId, 'estimate');
      assert.deepEqual(conversions, [{ eventName: 'inquiry_received', params: { form_id: 'estimate' } }]);
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('submitLead does not emit a Google inquiry on 400 or 500 errors', async () => {
  const originalFetch = globalThis.fetch;

  for (const status of [400, 500]) {
    let capturedBody: Record<string, unknown> | null = null;
    globalThis.fetch = (async (_input: string | URL | Request, init?: RequestInit) => {
      capturedBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
      return new Response(JSON.stringify({ detail: `HTTP ${status} failure` }), { status });
    }) as typeof fetch;

    try {
      await withMockBrowser(SAMPLE_ATTRIBUTION, async (conversions) => {
        await assert.rejects(
          () =>
            submitLead({
              service: 'repair',
              size: 'lt1500',
              zip: '92054',
              name: 'Sam Lee',
              phone: '(760) 555-0199',
              low: 500,
              high: 1200,
            }),
          new RegExp(`HTTP ${status} failure`),
        );
        assert.ok(capturedBody);
        assert.deepEqual(capturedBody['attribution'], SAMPLE_ATTRIBUTION);
        assert.equal(conversions.length, 0, `conversion must not fire on HTTP ${status}`);
      });
    } finally {
      globalThis.fetch = originalFetch;
    }
  }
});

test('getPageAttribution safely returns undefined when window or helper throws', async () => {
  assert.equal(getPageAttribution(), undefined);
  await withMockBrowser(
    () => {
      throw new Error('storage blocked');
    },
    async () => {
      assert.equal(getPageAttribution(), undefined);
    },
  );
});

test('an inspection retry carries the chosen request and emits one anonymous receipt per channel', async () => {
  const originalFetch = globalThis.fetch;
  const payloads: Record<string, unknown>[] = [];
  globalThis.fetch = async (_input, init) => {
    payloads.push(JSON.parse(String(init?.body)));
    return Response.json({ ok: true, submissionId: 'replayed', status: 'received' });
  };
  try {
    await withMockBrowser(SAMPLE_ATTRIBUTION, async (conversions) => {
      const events: unknown[] = [];
      Object.assign(window, { __ruTrackEvent: (...args: unknown[]) => events.push(args) });
      const input = { name: 'Test', phone: '7605550100', service: 'repair', zip: '92054',
        formType: 'inspection', leadSource: 'website_inspection', submissionKey: 'same-key',
        low: 0, high: 0, inspectionType: 'Roof certificate', inspectionId: 'roof-certification' as const };
      await submitLead(input);
      await submitLead(input);
      assert.equal(payloads.length, 2);
      assert.deepEqual(payloads[0], payloads[1]);
      assert.equal(payloads[0].serviceType, 'Roof certificate');
      assert.equal(payloads[0].service_type, 'roof-certification');
      assert.equal(payloads[0].estimated_value, undefined);
      assert.doesNotMatch(String(payloads[0].notes), /Calculated Ballpark/);
      assert.deepEqual(events, [['inquiry_received', { form_id: 'inspection' }]]);
      assert.deepEqual(conversions, [{ eventName: 'inquiry_received', params: { form_id: 'inspection' } }]);
      Object.assign(window, { __ruTrackEvent: () => { throw Error('blocked'); } });
      trackGoogleInquiry('another', 'ai_panther');
      trackGoogleInquiry('another', 'ai_panther');
      assert.equal(conversions.length, 2);
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
