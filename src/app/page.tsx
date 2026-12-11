import { Suspense } from 'react';
import HomeFeedClient from '@/components/HomeFeedClient';
import {
  getAllCategories,
  getAllPostSummaries,
  getFeaturedDecorPosts,
} from '@/lib/content';

const CURATED_AMBIENTES = [
  { slug: 'decoracao', fallbackName: 'Decoração', image: '/editorial/ambiente-decoracao.jpg' },
  { slug: 'quartos', fallbackName: 'Quartos', image: '/editorial/ambiente-quartos.jpg' },
  { slug: 'apartamento', fallbackName: 'Apartamento', image: '/editorial/ambiente-apartamento.jpg' },
  { slug: 'reformas', fallbackName: 'Reformas', image: '/editorial/ambiente-reformas.jpg' },
  { slug: 'iluminacao', fallbackName: 'Iluminação', image: '/editorial/ambiente-iluminacao.jpg' },
  { slug: 'banheiro', fallbackName: 'Banheiro', image: '/editorial/ambiente-banheiro.jpg' },
];

export default function HomePage() {
  const posts = getAllPostSummaries();
  const featuredDecor = getFeaturedDecorPosts(3);
  const allCategories = getAllCategories();

  const curatedAmbientes = CURATED_AMBIENTES.map((item) => {
    const found = allCategories.find((c) => c.slug === item.slug);
    return {
      slug: item.slug,
      name: found?.name || item.fallbackName,
      count: found?.count || 0,
      image: item.image,
    };
  });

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
      <HomeFeedClient
        posts={posts}
        featuredDecor={featuredDecor}
        curatedAmbientes={curatedAmbientes}
      />
    </Suspense>
  );
}
