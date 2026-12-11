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
      category?.description || `Matérias e inspirações sobre ${name} no Defior Decor.`,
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
    <div className="portal-container">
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
