'use client';

import { useState, useMemo, type FormEvent } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import type { PostSummary } from '@/lib/content';
import PostCard from './PostCard';

interface CuratedTheme {
  slug: string;
  name: string;
  count: number;
}

interface HomeFeedClientProps {
  posts: PostSummary[];
  curatedThemes: CuratedTheme[];
}

const FEED_PAGE_SIZE = 9;

const QUICK_FILTERS = [
  { slug: 'all', label: 'Todas' },
  { slug: 'decoracao', label: 'Decoração' },
  { slug: 'quartos', label: 'Quartos' },
  { slug: 'apartamento', label: 'Apartamento' },
  { slug: 'reformas', label: 'Reformas' },
  { slug: 'iluminacao', label: 'Iluminação' },
  { slug: 'dicas', label: 'Dicas' },
  { slug: 'noticias', label: 'Notícias' },
];

function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export default function HomeFeedClient({
  posts,
  curatedThemes,
}: HomeFeedClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = (searchParams.get('s') || '').trim();

  const [activeFilter, setActiveFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(FEED_PAGE_SIZE);
  const [searchDraft, setSearchDraft] = useState(query);

  // Search results
  const searchResults = useMemo(() => {
    if (!query) return [];
    const norm = normalizeText(query);
    return posts.filter((post) => {
      const haystack = normalizeText(
        `${post.title} ${post.excerpt} ${post.categories.map((c) => c.name).join(' ')} ${post.author.name}`
      );
      return haystack.includes(norm);
    });
  }, [posts, query]);

  // Normal portal slices: Hero (0), Highlights (1..3), Feed (4..end or filtered)
  const heroPost = posts[0];
  const highlightPosts = posts.slice(1, 4);

  const feedPool = useMemo(() => {
    if (activeFilter === 'all') {
      return posts.slice(4);
    }
    return posts.filter((p) =>
      p.categories.some((c) => c.slug === activeFilter)
    );
  }, [posts, activeFilter]);

  function handleRefineSearch(e: FormEvent) {
    e.preventDefault();
    const cleaned = searchDraft.trim();
    if (cleaned) {
      router.push(`/?s=${encodeURIComponent(cleaned)}`);
    } else {
      router.push('/');
    }
  }

  // Search Mode (`/?s=...`)
  if (query) {
    const visibleResults = searchResults.slice(0, visibleCount);
    const hasMoreSearch = visibleCount < searchResults.length;

    return (
      <div className="portal-container">
        <header className="archive-header">
          <div>
            <span className="archive-header__eyebrow">Busca no Portal</span>
            <h1 className="archive-header__title">&ldquo;{query}&rdquo;</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <span className="archive-header__count">
              {searchResults.length}{' '}
              {searchResults.length === 1 ? 'matéria encontrada' : 'matérias encontradas'}
            </span>
            <Link href="/" className="filter-pill">
              Limpar busca
            </Link>
          </div>
        </header>

        <form
          onSubmit={handleRefineSearch}
          role="search"
          className="portal-search-bar__form"
          style={{ marginBottom: '48px', marginLeft: 0 }}
        >
          <input
            type="search"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            placeholder="Refinar busca..."
            className="portal-search-bar__input"
            aria-label="Refinar busca"
          />
          <button type="submit" className="portal-search-bar__submit">
            Buscar
          </button>
        </form>

        {visibleResults.length === 0 ? (
          <div className="empty-state">
            <h2>Nenhuma matéria encontrada</h2>
            <p>Não encontramos resultados para &ldquo;{query}&rdquo;. Tente outro termo ou explore nossos ambientes.</p>
            <Link href="/" className="portal-btn">
              Voltar para a capa
            </Link>
          </div>
        ) : (
          <>
            <div className="editorial-grid">
              {visibleResults.map((post, idx) => (
                <PostCard key={post.id} post={post} priority={idx < 3} />
              ))}
            </div>
            {hasMoreSearch && (
              <div className="load-more-wrap">
                <button
                  type="button"
                  className="portal-btn"
                  onClick={() => setVisibleCount((c) => c + FEED_PAGE_SIZE)}
                >
                  Carregar mais resultados
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // Portal Homepage Mode
  const visibleFeed = feedPool.slice(0, visibleCount);
  const hasMoreFeed = visibleCount < feedPool.length;
  const heroCat = heroPost?.categories[0];

  return (
    <>
      {/* 1. Editorial Hero Showcase */}
      {heroPost && (
        <section className="hero-section">
          <div className="portal-container">
            <article className="hero-editorial">
              {heroPost.featuredImage && (
                <Link
                  href={`/${heroPost.slug}/`}
                  className="hero-editorial__media"
                >
                  <img
                    src={heroPost.featuredImage.url}
                    alt={heroPost.featuredImage.alt || heroPost.title}
                    className="hero-editorial__img"
                    loading="eager"
                  />
                </Link>
              )}

              <div className="hero-editorial__content">
                {heroCat && (
                  <Link
                    href={`/category/${heroCat.slug}/`}
                    className="eyebrow-tag"
                  >
                    {heroCat.name}
                  </Link>
                )}

                <h1 className="hero-editorial__title">
                  <Link href={`/${heroPost.slug}/`}>{heroPost.title}</Link>
                </h1>

                {heroPost.excerpt && (
                  <p className="hero-editorial__excerpt">{heroPost.excerpt}</p>
                )}

                <div className="hero-editorial__footer">
                  <div className="meta-line">
                    <Link href={`/author/${heroPost.author.slug}/`}>
                      Por {heroPost.author.name}
                    </Link>
                    <span className="meta-dot" aria-hidden="true" />
                    <span>{heroPost.readingTime} min de leitura</span>
                  </div>

                  <Link href={`/${heroPost.slug}/`} className="editorial-cta">
                    Ler matéria <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </section>
      )}

      {/* 2. Curated Highlights */}
      {highlightPosts.length > 0 && (
        <section className="portal-section">
          <div className="portal-container">
            <div className="section-header">
              <div>
                <span className="section-header__eyebrow">01 — Seleção da Redação</span>
                <h2 className="section-header__title">Em Destaque</h2>
              </div>
              <Link href="/category/decoracao/" className="editorial-cta">
                Ver Decoração <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="editorial-grid">
              {highlightPosts.map((post) => (
                <PostCard key={post.id} post={post} priority />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Ambientes & Temas Band */}
      {curatedThemes.length > 0 && (
        <section className="ambientes-band" aria-label="Explorar por tema">
          <div className="portal-container">
            <div className="section-header" style={{ borderBottomColor: 'var(--border-strong)' }}>
              <div>
                <span className="section-header__eyebrow">02 — Curadoria por Ambiente</span>
                <h2 className="section-header__title">Explore o Portal</h2>
              </div>
            </div>

            <div className="ambientes-grid">
              {curatedThemes.map((theme, idx) => (
                <Link
                  key={theme.slug}
                  href={`/category/${theme.slug}/`}
                  className="ambiente-tile"
                >
                  <span className="ambiente-tile__num">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <div className="ambiente-tile__name">{theme.name}</div>
                    <div className="ambiente-tile__count">
                      {theme.count} {theme.count === 1 ? 'matéria' : 'matérias'}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Complete Editorial Archive with Live Filter Pills */}
      <section className="portal-section">
        <div className="portal-container">
          <div className="section-header">
            <div>
              <span className="section-header__eyebrow">03 — Arquivo Editorial</span>
              <h2 className="section-header__title">Últimas Matérias</h2>
            </div>

            <div className="filter-pills" role="tablist" aria-label="Filtrar por categoria">
              {QUICK_FILTERS.map((f) => (
                <button
                  key={f.slug}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === f.slug}
                  className={`filter-pill${activeFilter === f.slug ? ' is-active' : ''}`}
                  onClick={() => {
                    setActiveFilter(f.slug);
                    setVisibleCount(FEED_PAGE_SIZE);
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="editorial-grid">
            {visibleFeed.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {hasMoreFeed && (
            <div className="load-more-wrap">
              <button
                type="button"
                className="portal-btn"
                onClick={() => setVisibleCount((c) => c + FEED_PAGE_SIZE)}
              >
                Carregar mais matérias
              </button>
              <span className="load-more-meta">
                Exibindo {visibleFeed.length} de {feedPool.length} matérias
              </span>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
