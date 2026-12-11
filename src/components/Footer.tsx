import Link from 'next/link';
import type { SiteConfig } from '@/lib/content';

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
            <Link href="/" aria-label={site.name}>
              <img
                src={site.logo}
                alt={site.name}
                className="portal-footer__logo"
                width={277}
                height={168}
              />
            </Link>
            <p className="portal-footer__tagline">
              Portal editorial de decoração, interiores e reformas práticas para
              transformar ambientes com leveza, funcionalidade e estilo.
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
          <span>Arquitetura, Interiores &amp; Estilo de Vida</span>
        </div>
      </div>
    </footer>
  );
}
