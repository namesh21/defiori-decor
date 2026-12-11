import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArchiveGridClient from '@/components/ArchiveGridClient';
import {
  DEFAULT_OG_IMAGE,
  SITE_URL,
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
  if (!author) return { title: 'Autor não encontrado', robots: { index: false, follow: false } };

  const canonical = `${SITE_URL}/author/${slug}/`;
  const description = `Matérias e guias de decoração publicados por ${author.name} no portal Defior Decor.`;

  return {
    title: author.name,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${author.name} — Defior Decor`,
      description,
      url: canonical,
      type: 'profile',
      images: [{ url: DEFAULT_OG_IMAGE }],
    },
  };
}

export default async function AuthorPage({ params }: AuthorPageProps) {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);

  if (!author) {
    notFound();
  }

  const posts = getPostsByAuthor(slug);
  const authorUrl = `${SITE_URL}/author/${slug}/`;

  const authorJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${authorUrl}#profile`,
        url: authorUrl,
        name: `${author.name} — Defior Decor`,
        inLanguage: 'pt-BR',
        mainEntity: {
          '@type': 'Person',
          name: author.name,
          url: authorUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: author.name, item: authorUrl },
        ],
      },
    ],
  };

  return (
    <div className="portal-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(authorJsonLd) }}
      />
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
