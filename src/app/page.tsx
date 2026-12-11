import { Suspense } from 'react';
import HomeFeedClient from '@/components/HomeFeedClient';
import { getAllCategories, getAllPostSummaries } from '@/lib/content';

const CURATED_THEME_SLUGS = [
  'decoracao',
  'quartos',
  'apartamento',
  'reformas',
  'iluminacao',
  'dicas',
];

export default function HomePage() {
  const posts = getAllPostSummaries();
  const allCategories = getAllCategories();

  const curatedThemes = CURATED_THEME_SLUGS.map((slug) =>
    allCategories.find((c) => c.slug === slug)
  )
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((c) => ({ slug: c.slug, name: c.name, count: c.count }));

  return (
    <Suspense
      fallback={
        <div
          className="portal-container"
          style={{ padding: '64px 20px', textAlign: 'center', color: 'var(--ink-muted)' }}
        >
          Carregando portal...
        </div>
      }
    >
      <HomeFeedClient posts={posts} curatedThemes={curatedThemes} />
    </Suspense>
  );
}
