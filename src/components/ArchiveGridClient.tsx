'use client';

import { useState } from 'react';
import type { PostSummary } from '@/lib/content';
import PostCard from './PostCard';

interface ArchiveGridClientProps {
  posts: PostSummary[];
}

const ARCHIVE_PAGE_SIZE = 12;

export default function ArchiveGridClient({ posts }: ArchiveGridClientProps) {
  const [visibleCount, setVisibleCount] = useState(ARCHIVE_PAGE_SIZE);
  const visiblePosts = posts.slice(0, visibleCount);
  const hasMore = visibleCount < posts.length;

  return (
    <>
      <div className="editorial-grid">
        {visiblePosts.map((post, index) => (
          <PostCard key={post.id} post={post} priority={index < 3} />
        ))}
      </div>

      {hasMore && (
        <div className="load-more-wrap">
          <button
            type="button"
            className="portal-btn"
            onClick={() => setVisibleCount((c) => c + ARCHIVE_PAGE_SIZE)}
          >
            Carregar mais matérias
          </button>
          <span className="load-more-meta">
            Exibindo {visiblePosts.length} de {posts.length} matérias
          </span>
        </div>
      )}
    </>
  );
}
