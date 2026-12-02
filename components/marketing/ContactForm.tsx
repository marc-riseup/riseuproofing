'use client';

import { useState } from 'react';
import { Icon } from '@/components/shared/Icon';
import { PHONE_HREF, PHONE_NUMBER } from '@/lib/utils';
import { formatPhone, getPageAttribution, isValidUsPhone } from '@/lib/ballpark';
import { TURNSTILE_CONFIGURED, useFormSecurity } from '@/lib/formTelemetry';
import CustomSelect from '@/components/shared/CustomSelect';
import { Turnstile } from '@/components/shared/Turnstile';

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState('residential');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileErrored, setTurnstileErrored] = useState(false);
  const [turnstileKey, setTurnstileKey] = useState(0);
  const { ensureFormToken, getSecurityPayload, resetFormToken, securityHandlers } = useFormSecurity('contact-form');
  const turnstilePending = TURNSTILE_CONFIGURED && !turnstileToken && !turnstileErrored;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || turnstilePending) return;
    if (!isValidUsPhone(phone)) {
      setErrorMessage('Please enter a valid 10-digit US phone number.');
      return;
    }
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const fd = new FormData(e.currentTarget);
      const formToken = await ensureFormToken();
      const { telemetry } = getSecurityPayload();
      const attribution = getPageAttribution();
      const body = {
        fullName: fd.get('fullName'),
        phone,
        email: fd.get('email'),
        serviceType: fd.get('serviceType'),
        address: fd.get('address'),
        message: fd.get('message'),
        formToken,
        telemetry,
        turnstileToken,
        ...(attribution ? { attribution } : {}),
      };
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.detail || errData.error || 'Unable to submit your request right now. Please try again.'
        );
      }
      const utmCampaign =
        attribution?.lastTouch?.utmCampaign ?? attribution?.firstTouch?.utmCampaign ?? undefined;
      window.__ruTrackConversion?.('generate_lead', {
        form_id: 'contact_form',
        utm_campaign: utmCampaign,
      });
      resetFormToken();
      setSubmitted(true);
    } catch (err: unknown) {
      setTurnstileToken('');
      setTurnstileErrored(false);
      setTurnstileKey((k) => k + 1);
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Unable to submit your request right now. Please check your connection and try again.';
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="glass-card-hero rounded-3xl p-6 sm:p-8 md:p-10 border border-slate-200/80 shadow-lg">
      {submitted ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="check-circle" className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-[var(--text-primary)] mb-2">
            Request Confirmed!
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto mb-6 leading-relaxed">
            Thank you! Your inspection request has been routed to our San Diego project team. A licensed specialist will contact you shortly.
          </p>
          <div className="glass-chip rounded-2xl p-4 mb-6 text-left max-w-md mx-auto">
            <p className="text-[11px] text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">
              Need Same-Day Emergency Response?
            </p>
            <a
              href={PHONE_HREF}
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-blue hover:text-[#1C88DD] transition-colors"
            >
              <Icon name="phone" className="w-4 h-4" />
              <span>Call our dispatch desk at {PHONE_NUMBER}</span>
            </a>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setErrorMessage(null);
              setPhone('');
              setTurnstileToken('');
              setTurnstileErrored(false);
              setTurnstileKey((k) => k + 1);
            }}
            className="text-xs text-[var(--text-muted)] hover:text-brand-blue underline cursor-pointer"
          >
            ← Submit Another Inquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} {...securityHandlers} className="space-y-4 sm:space-y-5">
          {errorMessage && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="font-bold">Submission Error</p>
                <p className="text-rose-700 mt-0.5">{errorMessage}</p>
              </div>
              <button
                type="submit"
                disabled={submitting || turnstilePending}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shrink-0 cursor-pointer transition-colors disabled:opacity-60"
              >
                {submitting ? 'Retrying...' : turnstilePending ? 'Verifying...' : 'Retry'}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="fullName" className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                Full Name *
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                placeholder="e.g. Sarah Jenkins"
                className="glass-input w-full px-4 py-3 rounded-xl text-sm font-medium"
              />
            </div>
            <div>
              <label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                Phone Number *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => {
                  setPhone(formatPhone(e.target.value));
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="(760) 000-0000"
                className="glass-input w-full px-4 py-3 rounded-xl text-sm font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@domain.com"
                className="glass-input w-full px-4 py-3 rounded-xl text-sm font-medium"
              />
            </div>
            <div>
              <label htmlFor="serviceType" className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
                Roofing Service Needed
              </label>
              <CustomSelect
                id="serviceType"
                name="serviceType"
                value={serviceType}
                onChange={setServiceType}
                options={[
                  { value: 'residential', label: 'Residential Tile / Shingle' },
                  { value: 'repair', label: 'Leak Diagnostic & Repair' },
                  { value: 'commercial', label: 'Commercial Flat / TPO' },
                  { value: 'solar', label: 'Solar Roofing Integration' },
                  { value: 'construction', label: 'General Construction / Dry Rot' },
                  { value: 'other', label: 'Other Inquiry' },
                ]}
                triggerClassName="glass-input rounded-xl text-sm font-medium py-2.5"
              />
            </div>
          </div>

          <div>
            <label htmlFor="address" className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
              Property Address or City
            </label>
            <input
              id="address"
              name="address"
              type="text"
              placeholder="e.g. 1234 Coast Hwy, Oceanside, CA"
              className="glass-input w-full px-4 py-3 rounded-xl text-sm font-medium"
            />
          </div>

          <div>
            <label htmlFor="message" className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 block">
              Project Details or Specific Concerns
            </label>
            <textarea
              id="message"
              name="message"
              rows={3}
              placeholder="Describe leak location, roof age, or project goals..."
              className="glass-input w-full px-4 py-3 rounded-xl text-sm font-medium resize-none"
            />
          </div>

          {/* Cloudflare Turnstile (Managed/Invisible) */}
          <Turnstile
            key={turnstileKey}
            onVerify={(token) => {
              setTurnstileErrored(false);
              setTurnstileToken(token);
            }}
            onExpire={() => setTurnstileToken('')}
            onError={() => {
              setTurnstileToken('');
              setTurnstileErrored(true);
            }}
          />

          <button
            type="submit"
            disabled={submitting || turnstilePending}
            className="w-full bg-[#2E9BF0] hover:bg-[#1C88DD] text-white font-bold text-xs uppercase tracking-wider py-4 px-8 rounded-xl shadow-xl shadow-brand-blue/30 transition-all flex items-center justify-center gap-2 cursor-pointer hover:brightness-110 disabled:opacity-75"
          >
            <span>
              {submitting
                ? 'Submitting Request...'
                : turnstilePending
                  ? 'Verifying...'
                  : 'Send Free Estimate Request'}
            </span>
            <Icon name="arrow-right" className="w-4 h-4" />
          </button>

          <div className="pt-2 flex items-center justify-center gap-4 text-[11px] text-[var(--text-muted)]">
            <span>✓ 100% Itemized Proposal</span>
            <span>•</span>
            <span>✓ No Obligation</span>
            <span>•</span>
            <span>✓ Licensed &amp; Bonded</span>
          </div>
        </form>
      )}
    </div>
  );
}
