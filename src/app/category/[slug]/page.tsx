import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArchiveGridClient from '@/components/ArchiveGridClient';
import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
  buildMetaDescription,
  getAllCategories,
  getCategoryBySlug,
  getPostsByCategory,
  getSiteConfig,
} from '@/lib/content';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const categories = getAllCategories();
  const navSlugs = getSiteConfig().navMenu.map((m) => m.slug);
  const allSlugs = new Set([...categories.map((c) => c.slug), ...navSlugs]);
  return [...allSlugs].map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  const navMatch = getSiteConfig().navMenu.find((m) => m.slug === slug);
  const name = category?.name || navMatch?.label;

  if (!name) {
    return { title: 'Categoria não encontrada', robots: { index: false, follow: false } };
  }

  const posts = getPostsByCategory(slug);
  const canonical = `${SITE_URL}/category/${slug}/`;
  const description = buildMetaDescription(
    category?.description,
    `Matérias, guias e inspirações sobre ${name} no portal Defior Decor.`
  );

  return {
    title: name,
    description,
    alternates: { canonical },
    // Prevent Soft-404 / Thin Content indexing on empty categories
    robots:
      posts.length === 0
        ? { index: false, follow: true }
        : { index: true, follow: true },
    openGraph: {
      title: `${name} — Defior Decor`,
      description,
      url: canonical,
      type: 'website',
      images: [{ url: posts[0]?.featuredImage?.url || DEFAULT_OG_IMAGE }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} — Defior Decor`,
      description,
      images: [posts[0]?.featuredImage?.url || DEFAULT_OG_IMAGE],
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  const navMatch = getSiteConfig().navMenu.find((m) => m.slug === slug);
  const name = category?.name || navMatch?.label;

  if (!name) {
    notFound();
  }

  const posts = getPostsByCategory(slug);
  const catUrl = `${SITE_URL}/category/${slug}/`;

  const categoryJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${catUrl}#collection`,
        url: catUrl,
        name: `${name} — Defior Decor`,
        description: buildMetaDescription(
          category?.description,
          `Matérias, guias e inspirações sobre ${name} no portal Defior Decor.`
        ),
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name, item: catUrl },
        ],
      },
    ],
  };

  return (
    <div className="portal-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryJsonLd) }}
      />
      <header className="archive-header">
        <div>
          <span className="archive-header__eyebrow">Editoria</span>
          <h1 className="archive-header__title">{name}</h1>
          {category?.description && (
            <p className="archive-header__desc">{category.description}</p>
          )}
        </div>
        <span className="archive-header__count">
          {posts.length} {posts.length === 1 ? 'matéria' : 'matérias'}
        </span>
      </header>

      {posts.length === 0 ? (
        <div className="empty-state">
          <h2>Em breve por aqui</h2>
          <p>Ainda não publicamos matérias nesta editoria. Explore outras inspirações na capa do portal.</p>
          <Link href="/" className="portal-btn">
            Voltar para a capa
          </Link>
        </div>
      ) : (
        <ArchiveGridClient posts={posts} />
      )}
    </div>
  );
}
