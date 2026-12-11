import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArchiveGridClient from '@/components/ArchiveGridClient';
import {
  getAllAuthors,
  getAuthorBySlug,
  getPostsByAuthor,
} from '@/lib/content';

interface AuthorPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllAuthors().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: AuthorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) return { title: 'Autor não encontrado' };

  return {
    title: author.name,
    description: `Matérias publicadas por ${author.name} no portal Defior Decor.`,
  };
}

export default async function AuthorPage({ params }: AuthorPageProps) {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);

  if (!author) {
    notFound();
  }

  const posts = getPostsByAuthor(slug);

  return (
    <div className="portal-container">
      <header className="archive-header">
        <div>
          <span className="archive-header__eyebrow">Redação</span>
          <h1 className="archive-header__title">{author.name}</h1>
        </div>
        <span className="archive-header__count">
          {posts.length} {posts.length === 1 ? 'matéria' : 'matérias'}
        </span>
      </header>

      {posts.length === 0 ? (
        <div className="empty-state">
          <h2>Nenhuma matéria publicada</h2>
          <p>Este autor ainda não possui artigos publicados no portal.</p>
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
