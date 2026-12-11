import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import PostCard from '@/components/PostCard';
import ReadingProgress from '@/components/ReadingProgress';
import {
  estimateReadingTime,
  getAllPages,
  getAllPosts,
  getPageBySlug,
  getPopularCategories,
  getPostBySlug,
  getRecentPosts,
  getRelatedPosts,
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
      description: page.excerpt || `${page.title} — Defior Decor`,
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

  // Static pages (sobre-nos, contato, politica-de-privacidade)
  const page = getPageBySlug(slug);
  if (page) {
    return (
      <div className="portal-container">
        <article className="static-page">
          <header className="static-page__header">
            <nav className="breadcrumb" aria-label="Navegação estrutural">
              <Link href="/">Início</Link>
              <span aria-hidden="true">/</span>
              <span>Institucional</span>
            </nav>
            <h1 className="static-page__title">{page.title}</h1>
          </header>
          <div
            className="editorial-prose"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        </article>
      </div>
    );
  }

  // Blog articles
  const post = getPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const recentPosts = getRecentPosts(5);
  const popularCategories = getPopularCategories(8);
  const relatedPosts = getRelatedPosts(post, 3);
  const readingTime = estimateReadingTime(post.content);
  const primaryCategory = post.categories[0];

  return (
    <div className="portal-container">
      <ReadingProgress />
      <article>
        <header className="article-header">
          <nav className="breadcrumb" aria-label="Navegação estrutural">
            <Link href="/">Início</Link>
            {primaryCategory && (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/category/${primaryCategory.slug}/`}>
                  {primaryCategory.name}
                </Link>
              </>
            )}
          </nav>

          <h1 className="article-header__title">{post.title}</h1>

          <div className="article-header__meta">
            {post.categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}/`}
                className="article-header__pill"
              >
                {cat.name}
              </Link>
            ))}
            <Link href={`/author/${post.author.slug}/`}>
              Por {post.author.name}
            </Link>
            <span className="meta-dot" aria-hidden="true" />
            <span>{readingTime} min de leitura</span>
          </div>
        </header>

        {post.featuredImage && (
          <figure className="article-hero-figure">
            <img
              src={post.featuredImage.url}
              alt={post.featuredImage.alt || post.title}
            />
          </figure>
        )}

        <div className="article-grid">
          <div
            className="editorial-prose"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          <Sidebar
            recentPosts={recentPosts}
            popularCategories={popularCategories}
          />
        </div>
      </article>

      {relatedPosts.length > 0 && (
        <section className="related-section" aria-label="Matérias relacionadas">
          <div className="section-header">
            <div>
              <span className="section-header__eyebrow">Continue Explorando</span>
              <h2 className="section-header__title">Matérias Relacionadas</h2>
            </div>
            {primaryCategory && (
              <Link
                href={`/category/${primaryCategory.slug}/`}
                className="editorial-cta"
              >
                Ver tudo em {primaryCategory.name} <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>

          <div className="editorial-grid">
            {relatedPosts.map((rel) => (
              <PostCard key={rel.id} post={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
