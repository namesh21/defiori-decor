import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getSiteConfig } from '@/lib/content';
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

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://defioridecor.com.br'
  ),
  title: {
    default: `${site.name} — Portal de Decoração & Interiores`,
    template: `%s — ${site.name}`,
  },
  description: site.tagline,
  icons: {
    icon: [
      { url: site.icon150, sizes: '32x32', type: 'image/jpeg' },
      { url: site.icon300, sizes: '192x192', type: 'image/jpeg' },
    ],
    apple: [{ url: site.icon300, sizes: '180x180', type: 'image/jpeg' }],
  },
  openGraph: {
    title: `${site.name} — ${site.tagline}`,
    description: site.tagline,
    locale: 'pt_BR',
    type: 'website',
    siteName: site.name,
  },
  verification: {
    google: [
      'Bo22v0mKV2UQ4xPsq-FfryKO5ko2ntI2PhQVHIG7FYQ',
      'q48ie9onmk7p8b-4mYOK7O2HuvPHB2QOv4L_Jt1hNfA',
    ],
    yandex: 'e42e49f806b19dec',
    other: {
      verification: '6fd01052f503431ee42ee67c89084801',
    },
  },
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
          data-ad-client="ca-pub-6719823110374690"
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"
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
