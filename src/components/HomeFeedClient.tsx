'use client';

import { Suspense, useEffect, useState, useMemo, type FormEvent } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import type { PostSummary } from '@/lib/content';
import PostCard from './PostCard';

function SearchParamReader({ onChange }: { onChange: (q: string) => void }) {
  const searchParams = useSearchParams();
  const q = (searchParams.get('s') || '').trim();

  useEffect(() => {
    onChange(q);
  }, [q, onChange]);

  return null;
}

interface CuratedAmbiente {
  slug: string;
  name: string;
  count: number;
  image: string;
}

interface HomeFeedClientProps {
  posts: PostSummary[];
  featuredDecor: PostSummary[];
  curatedAmbientes: CuratedAmbiente[];
}

const FEED_PAGE_SIZE = 9;

const QUICK_FILTERS = [
  { slug: 'all', label: 'Todas' },
  { slug: 'decoracao', label: 'Decoração' },
  { slug: 'quartos', label: 'Quartos' },
  { slug: 'apartamento', label: 'Apartamento' },
  { slug: 'reformas', label: 'Reformas' },
  { slug: 'iluminacao', label: 'Iluminação' },
  { slug: 'banheiro', label: 'Banheiro' },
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
  featuredDecor,
  curatedAmbientes,
}: HomeFeedClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const [activeFilter, setActiveFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(FEED_PAGE_SIZE);
  const [searchDraft, setSearchDraft] = useState('');

  useEffect(() => {
    setSearchDraft(query);
    if (query) setVisibleCount(FEED_PAGE_SIZE);
  }, [query]);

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

  const featuredIds = useMemo(
    () => new Set(featuredDecor.map((p) => p.id)),
    [featuredDecor]
  );

  const feedPool = useMemo(() => {
    if (activeFilter === 'all') {
      return posts.filter((p) => !featuredIds.has(p.id));
    }
    return posts.filter((p) =>
      p.categories.some((c) => c.slug === activeFilter)
    );
  }, [posts, activeFilter, featuredIds]);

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
        <Suspense fallback={null}>
          <SearchParamReader onChange={setQuery} />
        </Suspense>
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

  const leadDecor = featuredDecor[0];
  const sideDecor = featuredDecor.slice(1, 3);
  const visibleFeed = feedPool.slice(0, visibleCount);
  const hasMoreFeed = visibleCount < feedPool.length;

  return (
    <>
      <Suspense fallback={null}>
        <SearchParamReader onChange={setQuery} />
      </Suspense>
      {/* 1. Architectural Editorial Cover Hero */}
      <section className="cover-hero" aria-label="Destaque do portal">
        <div className="portal-container">
          <div className="cover-frame">
            <img
              src="/editorial/hero-editorial.jpg"
              alt="Sala minimalista banhada em luz natural com sofá bouclé, mesa de travertino e cortinas de linho"
              className="cover-frame__img"
              loading="eager"
            />
            <div className="cover-frame__scrim" aria-hidden="true" />
            <div className="cover-frame__content">
              <div className="cover-frame__copy">
                <span className="cover-frame__eyebrow">
                  Portal de Arquitetura &amp; Interiores
                </span>
                <h1 className="cover-frame__title">
                  A Arte de Habitar com <em>Leveza</em> e Propósito
                </h1>
                <p className="cover-frame__subtitle">
                  Curadoria editorial de decoração minimalista, soluções de
                  interiores e guias práticos para transformar cada ambiente da
                  casa com atemporalidade.
                </p>
              </div>

              <div className="cover-frame__actions">
                <Link href="/category/decoracao/" className="cover-btn cover-btn--primary">
                  Explorar Decoração <span aria-hidden="true">→</span>
                </Link>
                <a href="#editorial" className="cover-btn cover-btn--ghost">
                  Últimas Matérias
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Curadoria de Interiores — Asymmetric Magazine Bento */}
      {leadDecor && (
        <section className="portal-section" aria-label="Curadoria de interiores">
          <div className="portal-container">
            <div className="section-header">
              <div>
                <span className="section-header__eyebrow">
                  01 — Seleção da Redação
                </span>
                <h2 className="section-header__title">Curadoria de Interiores</h2>
              </div>
              <Link href="/category/quartos/" className="editorial-cta">
                Explorar Quartos <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="bento-curadoria">
              <article className="bento-lead">
                {leadDecor.featuredImage && (
                  <Link
                    href={`/${leadDecor.slug}/`}
                    className="bento-lead__media"
                  >
                    <img
                      src={leadDecor.featuredImage.url}
                      alt={leadDecor.featuredImage.alt || leadDecor.title}
                      className="bento-lead__img"
                      loading="eager"
                    />
                  </Link>
                )}
                {leadDecor.categories[0] && (
                  <Link
                    href={`/category/${leadDecor.categories[0].slug}/`}
                    className="editorial-card__cat"
                  >
                    {leadDecor.categories[0].name}
                  </Link>
                )}
                <h3 className="bento-lead__title">
                  <Link href={`/${leadDecor.slug}/`}>{leadDecor.title}</Link>
                </h3>
                {leadDecor.excerpt && (
                  <p className="bento-lead__excerpt">{leadDecor.excerpt}</p>
                )}
                <div className="meta-line">
                  <Link href={`/author/${leadDecor.author.slug}/`}>
                    Por {leadDecor.author.name}
                  </Link>
                  <span className="meta-dot" aria-hidden="true" />
                  <span>{leadDecor.readingTime} min de leitura</span>
                </div>
              </article>

              <div className="bento-stack">
                {sideDecor.map((post) => (
                  <article key={post.id} className="bento-side-card">
                    {post.featuredImage && (
                      <Link
                        href={`/${post.slug}/`}
                        className="bento-side-card__media"
                      >
                        <img
                          src={post.featuredImage.url}
                          alt={post.featuredImage.alt || post.title}
                          className="bento-side-card__img"
                          loading="eager"
                        />
                      </Link>
                    )}
                    <div>
                      {post.categories[0] && (
                        <Link
                          href={`/category/${post.categories[0].slug}/`}
                          className="editorial-card__cat"
                        >
                          {post.categories[0].name}
                        </Link>
                      )}
                      <h3 className="bento-side-card__title">
                        <Link href={`/${post.slug}/`}>{post.title}</Link>
                      </h3>
                      <div className="meta-line">
                        <Link href={`/author/${post.author.slug}/`}>
                          {post.author.name}
                        </Link>
                        <span className="meta-dot" aria-hidden="true" />
                        <span>{post.readingTime} min</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Photographic Ambientes Gallery Band */}
      {curatedAmbientes.length > 0 && (
        <section className="ambientes-band" aria-label="Ambientes e inspirações">
          <div className="portal-container">
            <div
              className="section-header"
              style={{ borderBottomColor: 'var(--border-strong)' }}
            >
              <div>
                <span className="section-header__eyebrow">
                  02 — Navegue por Espaço
                </span>
                <h2 className="section-header__title">
                  Ambientes &amp; Inspirações
                </h2>
              </div>
              <Link href="/category/apartamento/" className="editorial-cta">
                Ver Apartamentos <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="ambientes-photo-grid">
              {curatedAmbientes.map((item, idx) => (
                <Link
                  key={item.slug}
                  href={`/category/${item.slug}/`}
                  className="ambiente-photo-card"
                >
                  <img
                    src={item.image}
                    alt={`Ambiente minimalista de ${item.name}`}
                    className="ambiente-photo-card__img"
                    loading="lazy"
                  />
                  <div className="ambiente-photo-card__scrim" aria-hidden="true" />
                  <div className="ambiente-photo-card__content">
                    <span className="ambiente-photo-card__num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="ambiente-photo-card__name">{item.name}</h3>
                    <span className="ambiente-photo-card__count">
                      {item.count} {item.count === 1 ? 'matéria' : 'matérias'} →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Editorial Manifesto */}
      <section className="manifesto-band" aria-label="Manifesto editorial">
        <div className="portal-container">
          <div className="manifesto-inner">
            <p className="manifesto-quote">
              &ldquo;Um bom espaço não se mede pelo excesso de objetos, mas pela
              qualidade da luz, da textura e do silêncio que ele oferece.&rdquo;
            </p>
            <span className="manifesto-label">
              Manifesto Editorial — Defior Decor
            </span>
          </div>
        </div>
      </section>

      {/* 5. Complete Editorial Archive with Live Filter Pills */}
      <section id="editorial" className="portal-section">
        <div className="portal-container">
          <div className="section-header">
            <div>
              <span className="section-header__eyebrow">
                03 — Arquivo Completo
              </span>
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
