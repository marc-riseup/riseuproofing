import { BRAND_ASSETS } from '@/lib/branding';
import type { Metadata } from 'next';
import Script from 'next/script';
import { Archivo, InterLocal } from './fonts';
import './globals.css';
import { buildRootGraphJsonLd, serializeJsonLd } from '@/lib/seo/metadata';
import { COMPANY_NAME } from '@/lib/utils';

export const metadata: Metadata = {
  title: {
    default: `San Diego Roofing Contractor | ${COMPANY_NAME}`,
    template: `%s | ${COMPANY_NAME}`,
  },
  description:
    'Licensed San Diego roofing & general building contractor (CSLB #1096492). Roof replacement, tile underlayment relay, 24/7 leak repair & solar detach-reset. Free estimates.',
  metadataBase: new URL('https://riseuprac.com'),
  keywords: [
    'san diego roofing contractor',
    'roofing company san diego',
    'roof replacement san diego',
    'tile roof relay san diego',
    'roof repair san diego',
    'commercial roofing san diego',
    'solar roofing detach and reset san diego',
    'oceanside roofing contractor',
    'carlsbad roofing company',
    'free drone roof inspection san diego',
    'roof financing san diego',
  ],
  authors: [{ name: COMPANY_NAME }],
  creator: COMPANY_NAME,
  publisher: COMPANY_NAME,
  category: 'Roofing and Construction Services',
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  verification: {
    google: 'google127c05be5b9b38a9',
  },
  icons: {
    icon: BRAND_ASSETS.favicon,
    shortcut: BRAND_ASSETS.favicon,
    apple: BRAND_ASSETS.appleIcon,
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const rootGraphJsonLd = buildRootGraphJsonLd();

  return (
    <html lang="en" className={`${Archivo.variable} ${InterLocal.variable}`} data-scroll-behavior="smooth">
      <body className="antialiased">
        <Script id="google-tag-gtag" strategy="afterInteractive">
          {`
            (function () {
              var measurementId = 'G-82QZ88P6TK';
              var hostname = window.location.hostname;
              if (hostname !== 'riseuprac.com' && hostname !== 'www.riseuprac.com') return;

              function isPrivatePage() {
                var section = window.location.pathname.split('/')[1];
                return ['admin', 'inspection', 'proposal', 'review', 'team', 'warranty'].includes(section);
              }
              if (isPrivatePage()) return;

              window.dataLayer = window.dataLayer || [];
              window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
              window.gtag('js', new Date());
              window.gtag('config', measurementId);
              window.__ruTrackGoogleEvent = function (eventName, params) {
                if (isPrivatePage()) return;
                window.gtag('event', eventName, Object.assign({}, params, { send_to: measurementId }));
              };

              var script = document.createElement('script');
              script.async = true;
              script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
              document.head.appendChild(script);
            })();
          `}
        </Script>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(rootGraphJsonLd) }}
        />
        {/* Rich analytics tracking — pageviews, clicks, scroll, forms, CTAs, session duration, UTMs */}
        <Script src="/tracker.js" strategy="afterInteractive" />
        {children}
      </body>
    </html>
  );
}
