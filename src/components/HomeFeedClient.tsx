'use client';

import { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import type { PostSummary } from '@/lib/content';
import PostCard from './PostCard';

interface HomeFeedClientProps {
  posts: PostSummary[];
}

const PAGE_SIZE = 10;

function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export default function HomeFeedClient({ posts }: HomeFeedClientProps) {
  const searchParams = useSearchParams();
  const query = (searchParams.get('s') || '').trim();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filteredPosts = useMemo(() => {
    if (!query) return posts;
    const norm = normalizeText(query);
    return posts.filter((post) => {
      const haystack = normalizeText(
        `${post.title} ${post.excerpt} ${post.categories.map((c) => c.name).join(' ')} ${post.author.name}`
      );
      return haystack.includes(norm);
    });
  }, [posts, query]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredPosts.length;

  // Search results mode (`/?s=...`)
  if (query) {
    return (
      <div className="o-grid">
        <div className="c-archive">
          <h1 className="c-archive__title">
            Resultados da busca por: <strong>{query}</strong>
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span className="c-archive__count">
              {filteredPosts.length}{' '}
              {filteredPosts.length === 1 ? 'post encontrado' : 'posts encontrados'}
            </span>
            <Link href="/" className="c-post-hero__tag">
              Limpar busca
            </Link>
          </div>
        </div>

        {visiblePosts.length === 0 ? (
          <div className="c-empty-state">
            <p>Nenhum artigo encontrado para &ldquo;{query}&rdquo;.</p>
            <Link href="/" className="c-btn">
              Voltar para a página inicial
            </Link>
          </div>
        ) : (
          <>
            <div className="c-post-grid">
              {visiblePosts.map((post, idx) => (
                <PostCard key={post.id} post={post} priority={idx < 3} />
              ))}
            </div>
            {hasMore && (
              <div className="c-pagination-wrap">
                <button
                  type="button"
                  className="c-btn c-btn--full"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                >
                  More Posts
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // Homepage asymmetric layout matching Nubia theme:
  // Row 1: Card 0 (2/3 width) + Card 1 (1/3 width)
  // Remaining rows: 3-column grid; if the trailing row has 2 cards, stretch them 50%/50%
  const afterHeroCount = Math.max(0, visiblePosts.length - 2);
  const trailingTwoStart =
    afterHeroCount > 0 && afterHeroCount % 3 === 2
      ? visiblePosts.length - 2
      : -1;

  return (
    <div className="o-grid">
      <div className="c-post-grid">
        {visiblePosts.map((post, index) => {
          let variant: 'first' | 'half' | 'stretch' | 'standard' = 'standard';
          if (index === 0) variant = 'first';
          else if (index === 1) variant = 'half';
          else if (trailingTwoStart !== -1 && index >= trailingTwoStart) {
            variant = 'stretch';
          }

          return (
            <PostCard
              key={post.id}
              post={post}
              variant={variant}
              priority={index < 2}
            />
          );
        })}
      </div>

      {hasMore && (
        <div className="c-pagination-wrap">
          <button
            type="button"
            className="c-btn c-btn--full"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          >
            More Posts
          </button>
        </div>
      )}
    </div>
  );
}
