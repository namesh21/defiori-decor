import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { DEFAULT_OG_IMAGE, SITE_URL, getSiteConfig } from '@/lib/content';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const site = getSiteConfig();

const DEFAULT_DESCRIPTION =
  'Portal editorial de decoração minimalista, arquitetura de interiores, reformas e inspirações práticas para transformar os ambientes da sua casa.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${site.name} — Portal de Decoração & Interiores`,
    template: `%s — ${site.name}`,
  },
  description: DEFAULT_DESCRIPTION,
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': `${SITE_URL}/feed/`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: site.icon150, sizes: '32x32', type: 'image/jpeg' },
      { url: site.icon300, sizes: '192x192', type: 'image/jpeg' },
    ],
    apple: [{ url: site.icon300, sizes: '180x180', type: 'image/jpeg' }],
  },
  openGraph: {
    title: `${site.name} — Portal de Decoração & Interiores`,
    description: DEFAULT_DESCRIPTION,
    url: `${SITE_URL}/`,
    locale: 'pt_BR',
    type: 'website',
    siteName: site.name,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1376,
        height: 768,
        alt: `${site.name} — Portal de Arquitetura e Interiores`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} — Portal de Decoração & Interiores`,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  verification: {
    google: [
      'Bo22v0mKV2UQ4xPsq-FfryKO5ko2ntI2PhQVHIG7FYQ',
      'q48ie9onmk7p8b-4mYOK7O2HuvPHB2QOv4L_Jt1hNfA',
    ],
    yandex: 'e42e49f806b19dec',
    other: {
      verification: '6fd01052f503431ee42ee67c89084801',
      'msvalidate.01': 'CD3A1957B09FD3E7E1C6A7B1EE3495F8',
      'google-adsense-account': 'ca-pub-6719823110374690',
    },
  },
};

const globalJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: site.name,
      url: `${SITE_URL}/`,
      email: 'contato@defioridecor.com.br',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}${site.icon300}`,
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: site.name,
      description: DEFAULT_DESCRIPTION,
      inLanguage: 'pt-BR',
      publisher: { '@id': `${SITE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_URL}/?s={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${playfair.variable} ${jakarta.variable}`}>
      <head>
        <script
          async
          data-ad-client="ca-pub-6719823110374690"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6719823110374690"
          crossOrigin="anonymous"
        />
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=UA-147506615-1"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'UA-147506615-2');
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalJsonLd) }}
        />
      </head>
      <body>
        <Header site={site} />
        <main id="content" className="portal-main">
          {children}
        </main>
        <Footer site={site} />
      </body>
    </html>
  );
}
