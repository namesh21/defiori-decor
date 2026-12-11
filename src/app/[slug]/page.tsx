import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import {
  getAllPages,
  getAllPosts,
  getPageBySlug,
  getPostBySlug,
  getRecentPosts,
} from '@/lib/content';

interface SlugPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts().map((p) => ({ slug: p.slug }));
  const pages = getAllPages().map((pg) => ({ slug: pg.slug }));
  return [...posts, ...pages];
}

export async function generateMetadata({
  params,
}: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;

  const page = getPageBySlug(slug);
  if (page) {
    return {
      title: page.title,
      description: page.excerpt || `${page.title} - Defior Decor`,
    };
  }

  const post = getPostBySlug(slug);
  if (post) {
    return {
      title: post.title,
      description: post.excerpt || post.title,
      openGraph: {
        title: post.title,
        description: post.excerpt || post.title,
        type: 'article',
        images: post.featuredImage ? [{ url: post.featuredImage.url }] : undefined,
      },
    };
  }

  return { title: 'Página não encontrada' };
}

export default async function SlugPage({ params }: SlugPageProps) {
  const { slug } = await params;

  // Check static pages first (sobre-nos, contato, politica-de-privacidade)
  const page = getPageBySlug(slug);
  if (page) {
    return (
      <div className="o-grid">
        <article className="c-page-container">
          <header className="c-page-header">
            <h1 className="c-page-header__title">{page.title}</h1>
          </header>
          <div
            className="c-content"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        </article>
      </div>
    );
  }

  // Check blog posts
  const post = getPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const recentPosts = getRecentPosts(5);
  const hasImage = Boolean(post.featuredImage?.url);

  return (
    <div className="o-grid">
      <article>
        <header
          className={`c-post-hero${
            hasImage ? ' c-post-hero--split' : ' c-post-hero--no-image'
          }`}
        >
          {hasImage && post.featuredImage && (
            <div className="c-post-hero__media">
              <img
                src={post.featuredImage.url}
                alt={post.featuredImage.alt || post.title}
                className="c-post-hero__img"
              />
            </div>
          )}

          <div className="c-post-hero__content">
            <h1 className="c-post-hero__title">{post.title}</h1>
            {post.categories.length > 0 && (
              <div className="c-post-hero__tags">
                {post.categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}/`}
                    className="c-post-hero__tag"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </header>

        <div className="c-single-layout">
          <div className="c-single-main">
            <div
              className="c-content"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </div>

          <Sidebar recentPosts={recentPosts} />
        </div>
      </article>
    </div>
  );
}
