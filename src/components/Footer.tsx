import Link from 'next/link';
import type { SiteConfig } from '@/lib/content';

interface FooterProps {
  site: SiteConfig;
}

export default function Footer({ site }: FooterProps) {
  return (
    <footer className="c-footer">
      <div className="o-grid">
        <div className="c-footer__top">
          <ul className="c-footer__list">
            {site.footerLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="c-footer__link">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
