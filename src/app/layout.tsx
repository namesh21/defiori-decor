import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getSiteConfig } from '@/lib/content';
import './globals.css';

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
});

const site = getSiteConfig();

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://defioridecor.com.br'
  ),
  title: {
    default: `${site.name} - ${site.tagline}`,
    template: `%s - ${site.name}`,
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
    title: `${site.name} - ${site.tagline}`,
    description: site.tagline,
    locale: 'pt_BR',
    type: 'website',
    siteName: site.name,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={roboto.variable}>
      <body>
        <Header site={site} />
        <main id="content" className="o-wrapper">
          {children}
        </main>
        <Footer site={site} />
      </body>
    </html>
  );
}
