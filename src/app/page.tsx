import { Suspense } from 'react';
import HomeFeedClient from '@/components/HomeFeedClient';
import { getAllPostSummaries } from '@/lib/content';

export default function HomePage() {
  const posts = getAllPostSummaries();

  return (
    <Suspense
      fallback={
        <div className="o-grid" style={{ padding: '40px 20px', textAlign: 'center', color: '#5d738d' }}>
          Carregando artigos...
        </div>
      }
    >
      <HomeFeedClient posts={posts} />
    </Suspense>
  );
}
