import Link from 'next/link';
import type { SiteConfig } from '@/lib/content';
import BrandLogo from './BrandLogo';

interface FooterProps {
  site: SiteConfig;
}

const FOOTER_AMBIENTES = [
  { label: 'Decoração', href: '/category/decoracao/' },
  { label: 'Quartos', href: '/category/quartos/' },
  { label: 'Apartamento', href: '/category/apartamento/' },
  { label: 'Reformas', href: '/category/reformas/' },
  { label: 'Iluminação', href: '/category/iluminacao/' },
  { label: 'Banheiro', href: '/category/banheiro/' },
];

export default function Footer({ site }: FooterProps) {
  return (
    <footer className="portal-footer">
      <div className="portal-container">
        <div className="portal-footer__grid">
          <div>
            <Link href="/" className="portal-footer__brand" aria-label={site.name}>
              <BrandLogo />
            </Link>
            <p className="portal-footer__tagline">
              Portal editorial de decoração minimalista, arquitetura de interiores
              e reformas inteligentes para transformar ambientes com permanência,
              luz natural e funcionalidade.
            </p>
          </div>

          <div>
            <h2 className="portal-footer__heading">Explorar Ambientes</h2>
            <ul className="portal-footer__list">
              {FOOTER_AMBIENTES.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="portal-footer__link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="portal-footer__heading">Institucional</h2>
            <ul className="portal-footer__list">
              {site.footerLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="portal-footer__link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="portal-footer__bottom">
          <span>{site.name} — {site.tagline}</span>
          <span>Arquitetura, Interiores &amp; Curadoria</span>
        </div>
      </div>
    </footer>
  );
}
