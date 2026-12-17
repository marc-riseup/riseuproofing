import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/shared/Icon';
import {
  buildMetadata,
  buildFAQJsonLd,
  serializeJsonLd,
} from '@/lib/seo/metadata';
import { Section, Container } from '@/components/shared/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { FAQAccordion } from '@/components/shared/FAQAccordion';
import { FinancingCalculator } from '@/components/marketing/FinancingCalculator';
import { ContactForm } from '@/components/marketing/ContactForm';
import { COMPANY_NAME, LICENSE_NUMBER, PHONE_HREF, PHONE_NUMBER } from '@/lib/utils';

export const metadata: Metadata = buildMetadata({
  title: 'Roof Financing San Diego | Monthly Payment Calculator',
  description:
    'Estimate monthly payments for your San Diego roofing project. Compare example terms, request a free inspection and check current options with our local team.',
  path: '/roof-financing-san-diego',
});

const FINANCING_FAQS = [
  {
    question: 'How does roof financing in San Diego work with Rise Up?',
    answer:
      'Start with an itemized roof estimate. Use the calculator to compare example payments, then ask for current written terms. The lender confirms eligibility, costs and repayment dates. This page does not submit a credit application.',
  },
  {
    question: 'Can I get roof financing in San Diego with zero down payment?',
    answer:
      'Ask the lender whether a down payment is required for your project. Setting the calculator to zero down shows an example only. Confirm the amount due at signing before proceeding.',
  },
  {
    question: 'Will applying for roof financing hurt my credit score?',
    answer:
      'The estimate form on this page asks our team to contact you. Before applying for credit, ask the lender which type of credit inquiry it uses and when it happens.',
  },
  {
    question: 'What credit score is needed for roof replacement loans in California?',
    answer:
      'Requirements vary by lender and program. Ask about eligibility and documentation before applying. The example payments on this page do not establish eligibility.',
  },
  {
    question: 'Are there any prepayment penalties if I pay off my loan early?',
    answer:
      'Review the written terms for early payoff fees and ask how the lender calculates a payoff amount. Confirm the answer before signing.',
  },
  {
    question: 'Can I finance both my new roof and solar panels or battery storage together?',
    answer:
      'We can itemize each part of the project. Ask the lender which items are eligible and whether the work can be included in a single agreement.',
  },
];

const FINANCING_OPTIONS = [
  {
    badge: 'Upfront costs',
    title: 'Down Payment Options',
    term: 'At signing',
    apr: 'Confirm amount',
    description:
      'Start with a free, itemized roof estimate. Ask what you would owe at signing and what costs the lender would include in the financed amount.',
    features: [
      'Confirm the deposit amount',
      'Review the total project price',
      'Check which items are included',
      'Ask when the first payment is due',
    ],
  },
  {
    badge: 'Monthly budget',
    title: 'Monthly Payments',
    term: 'Compare terms',
    apr: 'Ask for current APR',
    description:
      'Use the same project cost when comparing repayment schedules. Ask for the monthly amount, total payments and fees for each term.',
    features: [
      'Compare the payment schedule',
      'Check whether the rate can change',
      'Ask about early payoff terms',
      'Confirm lender eligibility criteria',
    ],
  },
  {
    badge: 'Project scope',
    title: 'Roofing & Solar Costs',
    term: 'Itemized scope',
    apr: 'Verify eligibility',
    description:
      'Planning a reroof with solar panels? Ask for separate line items for removal, roofing and reinstallation so the lender can confirm what is covered.',
    features: [
      'Identify roof repair costs',
      'Separate panel removal and reset',
      'Ask about equipment costs',
      'Confirm the amount to finance',
    ],
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Free On-Site Inspection & Estimate',
    desc: 'Our certified roofing specialist conducts a comprehensive physical inspection and provides an exact, transparent project proposal.',
  },
  {
    step: '02',
    title: 'Review Your Options',
    desc: 'Ask about eligibility, any required credit checks and upfront costs before starting a lender application.',
  },
  {
    step: '03',
    title: 'Choose Your Payment Schedule',
    desc: 'Review the written rate, repayment period, fees and total amount due with your lender.',
  },
  {
    step: '04',
    title: 'Flawless Installation & Warranty',
    desc: 'Our master craftsmen install your new roof system to California Title 24 standards, backed by our 25-year warranty.',
  },
];

export default function RoofFinancingSanDiegoPage() {
  const faqJsonLd = buildFAQJsonLd(FINANCING_FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a192f]/90 via-[#0d213a]/80 to-slate-900/95 pointer-events-none" />
        <div
          className="absolute inset-0 opacity-15 mix-blend-overlay pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, #0099FF 0%, transparent 60%), radial-gradient(circle at 80% 70%, #F59E0B 0%, transparent 50%)',
          }}
        />

        <Container className="relative z-10">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Services', href: '/services' },
              { label: 'Roof Financing San Diego', href: '/roof-financing-san-diego' },
            ]}
          />

          <div className="max-w-4xl mt-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-brand-gold/20 text-brand-gold border border-brand-gold/30 mb-6">
              <Icon name="badge-percent" className="w-4 h-4" />
              <span>Compare San Diego Roof Financing Options</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
              Affordable <span className="text-brand-blue">Roof Financing</span> in San Diego
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-slate-300 leading-relaxed max-w-3xl">
              Explore example payments for a San Diego roof project. Start with a free inspection and ask us about current options. Actual rates and terms depend on lender approval.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#calculator"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-blue hover:bg-[#1C88DD] text-white font-bold text-base shadow-lg transition-all"
              >
                <span>Calculate Monthly Payment</span>
                <Icon name="calculator" className="w-5 h-5" />
              </a>
              <a
                href={PHONE_HREF}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-bold text-base transition-all"
              >
                <Icon name="phone" className="w-4 h-4 text-brand-gold" />
                <span>Call {PHONE_NUMBER}</span>
              </a>
            </div>

            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-800 text-xs text-slate-300 font-medium">
              <div className="flex items-center gap-2">
                <Icon name="check-circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Free Estimate</span>
              </div>
              <div className="flex items-center gap-2">
                <Icon name="check-circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Payment Calculator</span>
              </div>
              <div className="flex items-center gap-2">
                <Icon name="check-circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Subject to Approval</span>
              </div>
              <div className="flex items-center gap-2">
                <Icon name="check-circle" className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>CSLB #{LICENSE_NUMBER}</span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Interactive Calculator Section */}
      <Section id="calculator" className="bg-slate-50 py-16 md:py-24">
        <Container>
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-blue">
              Plan Your Investment
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">
              Calculate Your Estimated Monthly Roof Payment
            </h2>
            <p className="text-slate-600 mt-3 text-base">
              Use this calculator to compare examples for different project costs and terms. These figures are illustrative. Check current rates, fees and eligibility with the lender.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <FinancingCalculator />
          </div>
        </Container>
      </Section>

      {/* Available Loan Options Section */}
      <Section className="py-16 md:py-24 bg-white">
        <Container>
          <SectionHeading
            label="Tailored Solutions"
            title="Comparing Roof Financing Options"
            subtitle="Use your project estimate and the written lender terms to compare upfront costs and total payments."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            {FINANCING_OPTIONS.map((opt) => (
              <div
                key={opt.title}
                className="bg-slate-50 rounded-3xl p-8 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-blue-100 text-brand-blue">
                      {opt.badge}
                    </span>
                    <span className="text-xs font-bold text-slate-500">{opt.term}</span>
                  </div>

                  <h3 className="text-2xl font-black text-slate-900 mb-1">{opt.title}</h3>
                  <div className="text-lg font-bold text-brand-blue mb-4">{opt.apr}</div>

                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    {opt.description}
                  </p>

                  <ul className="space-y-3 mb-8">
                    {opt.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs font-medium text-slate-700">
                        <Icon name="check-circle" className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#pre-qualify"
                  className="w-full text-center py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors"
                >
                  Ask About Financing
                </a>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 4-Step How It Works Section */}
      <Section className="py-16 md:py-24 bg-slate-900 text-white">
        <Container>
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-gold">
              Streamlined Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-2">
              How Roof Financing Works With Rise Up
            </h2>
            <p className="text-slate-300 mt-3 text-base">
              From a free inspection to reviewing costs and planning your installation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s) => (
              <div
                key={s.step}
                className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 relative overflow-hidden"
              >
                <div className="text-3xl font-black text-brand-blue/30 font-mono mb-3">
                  {s.step}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{s.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* FAQs Section */}
      <Section className="py-16 md:py-24 bg-slate-50">
        <Container>
          <SectionHeading
            label="Frequently Asked Questions"
            title="Everything You Need to Know About San Diego Roof Financing"
            subtitle="Transparent answers to the most common questions regarding credit checks, rates, and approval."
          />

          <div className="max-w-3xl mx-auto mt-12">
            <FAQAccordion items={FINANCING_FAQS} />
          </div>
        </Container>
      </Section>

      {/* Pre-Qualify Contact Form Section */}
      <Section id="pre-qualify" className="py-16 md:py-24 bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-black uppercase tracking-widest text-brand-blue">
                Financing Inquiry
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                Request a Free Roof Inspection & Discuss Financing
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Our San Diego team can help you compare a <Link href="/services/roof-repair" className="text-brand-blue hover:underline">roof repair</Link> with a <Link href="/services/roof-replacement" className="text-brand-blue hover:underline">full replacement</Link>. Use this form to ask about your project. Applying for credit is a separate step.
              </p>

              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-blue-50 text-brand-blue">
                    <Icon name="shield-check" className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Zero Obligation & Zero Pressure</h3>
                    <p className="text-xs text-slate-500">Inspections and estimates are free.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-blue-50 text-brand-blue">
                    <Icon name="clock" className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Local Scheduling</h3>
                    <p className="text-xs text-slate-500">We’ll respond within a few hours to arrange your visit.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <p className="text-xs text-slate-400">
                  Prefer speaking with a financing coordinator? Call us directly at{' '}
                  <a href={PHONE_HREF} className="font-bold text-brand-blue hover:underline">
                    {PHONE_NUMBER}
                  </a>
                  .
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <ContactForm />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
