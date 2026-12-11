import Link from 'next/link';
import type { PostSummary } from '@/lib/content';

interface PostCardProps {
  post: PostSummary;
  priority?: boolean;
}

export default function PostCard({ post, priority = false }: PostCardProps) {
  const primaryCategory = post.categories[0];
  const hasImage = Boolean(post.featuredImage?.url);

  if (!hasImage) {
    return (
      <article className="editorial-card editorial-card--typographic">
        <span className="editorial-card__ornament" aria-hidden="true">
          &ldquo;
        </span>
        <div className="editorial-card__body">
          {primaryCategory && (
            <Link
              href={`/category/${primaryCategory.slug}/`}
              className="editorial-card__cat"
            >
              {primaryCategory.name}
            </Link>
          )}
          <h3 className="editorial-card__title">
            <Link href={`/${post.slug}/`}>{post.title}</Link>
          </h3>
          {post.excerpt && (
            <p className="editorial-card__excerpt">{post.excerpt}</p>
          )}
        </div>
        <div className="editorial-card__meta">
          <Link href={`/author/${post.author.slug}/`}>{post.author.name}</Link>
          <span>{post.readingTime} min</span>
        </div>
      </article>
    );
  }

  return (
    <article className="editorial-card">
      {post.featuredImage && (
        <Link href={`/${post.slug}/`} className="editorial-card__media">
          <img
            src={post.featuredImage.url}
            alt={post.featuredImage.alt || post.title}
            className="editorial-card__img"
            loading={priority ? 'eager' : 'lazy'}
          />
        </Link>
      )}

      <div className="editorial-card__body">
        {primaryCategory && (
          <Link
            href={`/category/${primaryCategory.slug}/`}
            className="editorial-card__cat"
          >
            {primaryCategory.name}
          </Link>
        )}

        <h3 className="editorial-card__title">
          <Link href={`/${post.slug}/`}>{post.title}</Link>
        </h3>

        {post.excerpt && (
          <p className="editorial-card__excerpt">{post.excerpt}</p>
        )}

        <div className="editorial-card__meta">
          <Link href={`/author/${post.author.slug}/`}>{post.author.name}</Link>
          <span>{post.readingTime} min de leitura</span>
        </div>
      </div>
    </article>
  );
}
