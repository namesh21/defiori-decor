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
    description: `Artigos publicados por ${author.name} no blog Defior Decor.`,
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
    <div className="o-grid">
      <header className="c-archive">
        <h1 className="c-archive__title">Autor: {author.name}</h1>
        <span className="c-archive__count">
          {posts.length} {posts.length === 1 ? 'artigo' : 'artigos'}
        </span>
      </header>

      {posts.length === 0 ? (
        <div className="c-empty-state">
          <p>Nenhum artigo publicado por este autor ainda.</p>
          <Link href="/" className="c-btn">
            Voltar para a página inicial
          </Link>
        </div>
      ) : (
        <ArchiveGridClient posts={posts} />
      )}
    </div>
  );
}
