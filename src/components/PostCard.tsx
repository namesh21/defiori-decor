import Link from 'next/link';
import type { PostSummary } from '@/lib/content';

interface PostCardProps {
  post: PostSummary;
  variant?: 'first' | 'half' | 'stretch' | 'standard';
  priority?: boolean;
}

export default function PostCard({
  post,
  variant = 'standard',
  priority = false,
}: PostCardProps) {
  const colClass =
    variant === 'first'
      ? 'c-post-col c-post-col--first'
      : variant === 'half'
        ? 'c-post-col c-post-col--half'
        : variant === 'stretch'
          ? 'c-post-col c-post-col--stretch'
          : 'c-post-col';

  const primaryCategory = post.categories[0];
  const hasImage = Boolean(post.featuredImage?.url);

  return (
    <article className={colClass}>
      <div className="c-post-card">
        {hasImage && post.featuredImage && (
          <Link href={`/${post.slug}/`} className="c-post-card__media">
            <img
              src={post.featuredImage.url}
              alt={post.featuredImage.alt || post.title}
              className="c-post-card__img"
              loading={priority ? 'eager' : 'lazy'}
            />
          </Link>
        )}

        <div
          className={`c-post-card__content${
            hasImage ? '' : ' c-post-card__content--raw'
          }`}
        >
          {primaryCategory && (
            <div className="c-post-card__tags">
              <Link
                href={`/category/${primaryCategory.slug}/`}
                className="c-post-card__tag"
              >
                {primaryCategory.name}
              </Link>
            </div>
          )}

          <h2 className="c-post-card__title">
            <Link href={`/${post.slug}/`}>{post.title}</Link>
          </h2>

          <div className="c-post-card__meta">
            <span>/ </span>
            <Link
              href={`/author/${post.author.slug}/`}
              className="c-post-card__author"
            >
              {post.author.name}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
