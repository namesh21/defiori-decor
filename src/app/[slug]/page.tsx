import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import PostCard from '@/components/PostCard';
import ReadingProgress from '@/components/ReadingProgress';
import LocalQuoteBanner from '@/components/LocalQuoteBanner';
import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
  buildMetaDescription,
  estimateReadingTime,
  getAllPages,
  getAllPosts,
  getPageBySlug,
  getPopularCategories,
  getPostBySlug,
  getRecentPosts,
  getRelatedPosts,
  getWordCount,
} from '@/lib/content';

interface SlugPageProps {
  params: Promise<{ slug: string }>;
}

const DEDICATED_PROTECTED_SLUGS = new Set([
  'como-garantir-a-seguranca-de-sua-familia',
  'como-evitar-invasoes-em-sua-residencia',
  'como-proteger-sua-casa-com-sistemas-de-seguranca',
  'como-prevenir-assaltos-no-seu-condominio',
  'como-manter-sua-casa-segura-com-cameras',
]);

export async function generateStaticParams() {
  const posts = getAllPosts()
    .filter((p) => !DEDICATED_PROTECTED_SLUGS.has(p.slug))
    .map((p) => ({ slug: p.slug }));
  const pages = getAllPages().map((pg) => ({ slug: pg.slug }));
  return [...posts, ...pages];
}

export async function generateMetadata({
  params,
}: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;

  const page = getPageBySlug(slug);
  if (page) {
    const description = buildMetaDescription(
      page.excerpt,
      `${page.title} — Defior Decor, portal de decoração e interiores.`
    );
    const canonical = `${SITE_URL}/${page.slug}/`;
    return {
      title: page.title,
      description,
      alternates: { canonical },
      openGraph: {
        title: page.title,
        description,
        url: canonical,
        type: 'website',
        images: [{ url: DEFAULT_OG_IMAGE }],
      },
      twitter: {
        card: 'summary_large_image',
        title: page.title,
        description,
        images: [DEFAULT_OG_IMAGE],
      },
    };
  }

  const post = getPostBySlug(slug);
  if (post) {
    const description = buildMetaDescription(post.excerpt, post.title);
    const canonical = `${SITE_URL}/${post.slug}/`;
    const ogImage = post.featuredImage?.url || DEFAULT_OG_IMAGE;

    return {
      title: post.title,
      description,
      alternates: { canonical },
      robots: post.noindex
        ? {
            index: false,
            follow: false,
            googleBot: { index: false, follow: false },
          }
        : undefined,
      authors: [{ name: post.author.name, url: `${SITE_URL}/author/${post.author.slug}/` }],
      openGraph: {
        title: post.title,
        description,
        url: canonical,
        type: 'article',
        publishedTime: post.date,
        modifiedTime: post.modified || post.date,
        authors: [post.author.name],
        section: post.categories[0]?.name,
        images: [
          {
            url: ogImage,
            alt: post.featuredImage?.alt || post.title,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: post.title,
        description,
        images: [ogImage],
      },
    };
  }

  return { title: 'Página não encontrada', robots: { index: false, follow: false } };
}

export default async function SlugPage({ params }: SlugPageProps) {
  const { slug } = await params;

  // Static pages (sobre-nos, contato, politica-de-privacidade)
  const page = getPageBySlug(slug);
  if (page) {
    const pageUrl = `${SITE_URL}/${page.slug}/`;
    const pageJsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${pageUrl}#webpage`,
          url: pageUrl,
          name: page.title,
          description: buildMetaDescription(page.excerpt, page.title),
          inLanguage: 'pt-BR',
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: page.title, item: pageUrl },
          ],
        },
      ],
    };

    return (
      <div className="portal-container">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
        />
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
  const wordCount = getWordCount(post.content);
  const primaryCategory = post.categories[0];

  const postUrl = `${SITE_URL}/${post.slug}/`;
  const postImage = `${SITE_URL}${post.featuredImage?.url || DEFAULT_OG_IMAGE}`;
  const breadcrumbItems: Array<{ '@type': string; position: number; name: string; item: string }> = [
    { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
  ];
  if (primaryCategory) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: primaryCategory.name,
      item: `${SITE_URL}/category/${primaryCategory.slug}/`,
    });
  }
  breadcrumbItems.push({
    '@type': 'ListItem',
    position: breadcrumbItems.length + 1,
    name: post.title,
    item: postUrl,
  });

  const articleJsonLd: { '@context': string; '@graph': Record<string, unknown>[] } = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${postUrl}#article`,
        mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
        headline: post.title,
        description: buildMetaDescription(post.excerpt, post.title),
        image: [postImage],
        datePublished: post.date,
        dateModified: post.modified || post.date,
        wordCount,
        inLanguage: 'pt-BR',
        articleSection: primaryCategory?.name || 'Decoração',
        author: {
          '@type': 'Person',
          name: post.author.name,
          url: `${SITE_URL}/author/${post.author.slug}/`,
        },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
    ],
  };

  if (post.faq && post.faq.length > 0) {
    articleJsonLd['@graph'].push({
      '@type': 'FAQPage',
      '@id': `${postUrl}#faq`,
      mainEntity: post.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return (
    <div className="portal-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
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
          <div>
            <div
              className="editorial-prose"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
            {(post.localLeadCta ||
              post.categories.some((c) => c.slug === 'cortinas')) && (
              <LocalQuoteBanner articleTitle={post.title} />
            )}
          </div>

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
