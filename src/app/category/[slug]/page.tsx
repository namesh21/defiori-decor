import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArchiveGridClient from '@/components/ArchiveGridClient';
import {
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
    return { title: 'Categoria não encontrada' };
  }

  return {
    title: name,
    description:
      category?.description || `Artigos sobre ${name} no blog Defior Decor.`,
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

  return (
    <div className="o-grid">
      <header className="c-archive">
        <h1 className="c-archive__title">Categoria: {name}</h1>
        {posts.length > 0 && (
          <span className="c-archive__count">
            {posts.length} {posts.length === 1 ? 'artigo' : 'artigos'}
          </span>
        )}
      </header>

      {posts.length === 0 ? (
        <div className="c-empty-state">
          <p>Nenhum artigo publicado nesta categoria ainda.</p>
          <Link href="/" className="c-btn">
            Ver todos os artigos
          </Link>
        </div>
      ) : (
        <ArchiveGridClient posts={posts} />
      )}
    </div>
  );
}
