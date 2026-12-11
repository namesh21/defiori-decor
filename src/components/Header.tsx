'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { SiteConfig } from '@/lib/content';
import BrandLogo from './BrandLogo';

interface HeaderProps {
  site: SiteConfig;
}

const PRIMARY_NAV = [
  { label: 'Início', href: '/' },
  { label: 'Decoração', href: '/category/decoracao/' },
  { label: 'Quartos', href: '/category/quartos/' },
  { label: 'Apartamento', href: '/category/apartamento/' },
  { label: 'Reformas', href: '/category/reformas/' },
  { label: 'Iluminação', href: '/category/iluminacao/' },
  { label: 'Banheiro', href: '/category/banheiro/' },
  { label: 'Cortinas', href: '/category/cortinas/' },
  { label: 'Sala', href: '/category/sala/' },
  { label: 'Dicas', href: '/category/dicas/' },
  { label: 'Reviews', href: '/category/reviews/' },
];

const DIRECTORY_GROUPS = [
  {
    title: 'Ambientes',
    items: [
      { label: 'Apartamento', slug: 'apartamento' },
      { label: 'Banheiro', slug: 'banheiro' },
      { label: 'Cozinha', slug: 'cozinha' },
      { label: 'Quartos', slug: 'quartos' },
      { label: 'Sala', slug: 'sala' },
      { label: 'Fachadas', slug: 'fachadas' },
    ],
  },
  {
    title: 'Acabamentos & Estilo',
    items: [
      { label: 'Decoração', slug: 'decoracao' },
      { label: 'Cortinas', slug: 'cortinas' },
      { label: 'Iluminação', slug: 'iluminacao' },
      { label: 'Papel de parede', slug: 'papel-de-parede' },
      { label: 'Portões', slug: 'portoes' },
      { label: 'Revestimentos', slug: 'revestimentos' },
    ],
  },
  {
    title: 'Artesanato & Casa',
    items: [
      { label: 'Artesanato', slug: 'artesanato' },
      { label: 'Bordado', slug: 'bordado' },
      { label: 'Crochê', slug: 'croche' },
      { label: 'Jardinagem', slug: 'jardinagem' },
      { label: 'Lembrancinhas', slug: 'lembrancinhas' },
      { label: 'Pallet', slug: 'pallet' },
      { label: 'Natal', slug: 'natal' },
    ],
  },
  {
    title: 'Guias & Editorial',
    items: [
      { label: 'Dicas', slug: 'dicas' },
      { label: 'Reformas', slug: 'reformas' },
      { label: 'Receitas', slug: 'receitas' },
      { label: 'Reviews', slug: 'reviews' },
      { label: 'Notícias', slug: 'noticias' },
      { label: 'Mercado imobiliário', slug: 'mercado-imobiliario' },
    ],
  },
];

export default function Header({ site }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setDirectoryOpen(false);
        setSearchOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const cleaned = query.trim();
    setSearchOpen(false);
    setDirectoryOpen(false);
    if (cleaned) {
      router.push(`/?s=${encodeURIComponent(cleaned)}`);
    } else {
      router.push('/');
    }
  }

  return (
    <header className="portal-header">
      <div className="portal-container">
        <div className="portal-header__top">
          <div className="portal-header__left">
            <button
              type="button"
              className="portal-icon-btn"
              aria-expanded={directoryOpen}
              aria-controls="portal-directory"
              onClick={() => {
                setDirectoryOpen((prev) => !prev);
                setSearchOpen(false);
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                {directoryOpen ? (
                  <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="1.4" />
                ) : (
                  <path d="M2 4H14M2 8H14M2 12H10" stroke="currentColor" strokeWidth="1.4" />
                )}
              </svg>
              <span className="portal-icon-btn__label">Ambientes</span>
            </button>
          </div>

          <Link
            href="/"
            className="portal-brand"
            aria-label={site.name}
            onClick={() => {
              setDirectoryOpen(false);
              setSearchOpen(false);
            }}
          >
            <BrandLogo />
          </Link>

          <div className="portal-header__right">
            <button
              type="button"
              className="portal-icon-btn"
              aria-expanded={searchOpen}
              aria-controls="portal-search"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                setDirectoryOpen(false);
              }}
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.4" />
                <path d="M11 11L14.5 14.5" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              <span className="portal-icon-btn__label">Buscar</span>
            </button>
          </div>
        </div>
      </div>

      <nav className="portal-nav-bar" aria-label="Navegação principal">
        <div className="portal-container">
          <ul className="portal-nav-list">
            {PRIMARY_NAV.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname === item.href.replace(/\/$/, '');
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`portal-nav-link${isActive ? ' is-active' : ''}`}
                    onClick={() => {
                      setDirectoryOpen(false);
                      setSearchOpen(false);
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {searchOpen && (
        <div id="portal-search" className="portal-search-bar">
          <div className="portal-container">
            <form onSubmit={handleSearch} role="search" className="portal-search-bar__form">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por ambientes, móveis, reformas ou dicas..."
                className="portal-search-bar__input"
                aria-label="Buscar no portal Defior Decor"
                autoFocus
              />
              <button type="submit" className="portal-search-bar__submit">
                Pesquisar
              </button>
            </form>
          </div>
        </div>
      )}

      {directoryOpen && (
        <div id="portal-directory" className="portal-directory">
          <div className="portal-container">
            <div className="portal-directory__head">
              <span className="portal-directory__eyebrow">
                Índice Completo de Categorias
              </span>
              <Link
                href="/sobre-nos/"
                className="portal-directory__link"
                onClick={() => setDirectoryOpen(false)}
              >
                Sobre o portal →
              </Link>
            </div>
            <div className="portal-directory__grid">
              {DIRECTORY_GROUPS.map((group) => (
                <div key={group.title}>
                  <h3 className="portal-directory__group-title">{group.title}</h3>
                  <ul className="portal-directory__list">
                    {group.items.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/category/${item.slug}/`}
                          className="portal-directory__link"
                          onClick={() => setDirectoryOpen(false)}
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
