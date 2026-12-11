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
      <div className="c-post-grid">
        {visiblePosts.map((post, index) => (
          <PostCard key={post.id} post={post} priority={index < 3} />
        ))}
      </div>

      {hasMore && (
        <div className="c-pagination-wrap">
          <button
            type="button"
            className="c-btn c-btn--full"
            onClick={() => setVisibleCount((c) => c + ARCHIVE_PAGE_SIZE)}
          >
            More Posts
          </button>
        </div>
      )}
    </>
  );
}
