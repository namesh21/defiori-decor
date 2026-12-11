'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { SiteConfig } from '@/lib/content';

interface HeaderProps {
  site: SiteConfig;
}

export default function Header({ site }: HeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="c-header">
      <div className="o-grid c-header__inner">
        <Link href="/" className="c-logo-link" aria-label={site.name}>
          <img
            src={site.logo}
            alt={site.name}
            className="c-logo"
            width={277}
            height={168}
          />
        </Link>

        <button
          type="button"
          className="c-nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? 'Fechar categorias' : 'Categorias'}
        </button>

        <nav
          id="main-navigation"
          className={`c-nav-wrap${menuOpen ? ' is-open' : ''}`}
          aria-label="Categorias"
        >
          <ul className="c-nav">
            {site.navMenu.map((item) => {
              const href = `/category/${item.slug}/`;
              const isActive = pathname === href || pathname === `/category/${item.slug}`;
              return (
                <li key={item.slug} className="c-nav__item">
                  <Link
                    href={href}
                    className={`c-nav__link${isActive ? ' is-active' : ''}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
