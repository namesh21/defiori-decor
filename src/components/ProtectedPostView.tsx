import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { getPostBySlug } from '@/lib/content';
import { PRIVATE_AUTH_COOKIE, isPostUnlocked } from '@/lib/private-auth';
import { LockPostButton, PasswordGate } from '@/components/PasswordGate';

export const PROTECTED_POST_METADATA: Metadata = {
  title: 'Conteúdo Restrito',
  description: 'Página privada protegida por senha.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      'max-snippet': 0,
    },
  },
};

export default async function ProtectedPostView({ slug }: { slug: string }) {
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const cookieStore = await cookies();
  const token = cookieStore.get(PRIVATE_AUTH_COOKIE)?.value;
  const unlocked = isPostUnlocked(token, slug);

  if (!unlocked) {
    return (
      <div className="portal-container">
        <PasswordGate slug={slug} />
      </div>
    );
  }

  return (
    <div className="portal-container">
      <article className="static-page">
        <header className="static-page__header">
          <div
            style={{
              marginBottom: '16px',
              display: 'flex',
              justifyContent: 'center',
              gap: '12px',
              alignItems: 'center',
            }}
          >
            <span className="password-gate__eyebrow" style={{ marginBottom: 0 }}>
              Área Privada Desbloqueada
            </span>
            <LockPostButton />
          </div>
          <h1 className="static-page__title">{post.title}</h1>
        </header>

        {post.featuredImage && (
          <figure className="article-hero-figure" style={{ marginBottom: '36px' }}>
            <img
              src={post.featuredImage.url}
              alt={post.featuredImage.alt || post.title}
            />
          </figure>
        )}

        <div
          className="editorial-prose"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>
    </div>
  );
}
