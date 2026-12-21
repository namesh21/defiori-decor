import type { NextConfig } from 'next';

const PROTECTED_SLUGS = [
  'como-garantir-a-seguranca-de-sua-familia',
  'como-evitar-invasoes-em-sua-residencia',
  'como-proteger-sua-casa-com-sistemas-de-seguranca',
  'como-prevenir-assaltos-no-seu-condominio',
  'como-manter-sua-casa-segura-com-cameras',
  'como-aprender-a-dirigir-rapidamente',
  'itens-da-mala-de-viagem',
  'cores-neutras-para-quarto-de-bebe',
  'decoracao-de-anime',
  'como-conquistar-mais-seguidores-reais',
  'como-jogar-truco-online-no-celular',
];

const PRIVATE_NOINDEX_HEADERS = [
  {
    key: 'X-Robots-Tag',
    value: 'noindex, nofollow, noarchive, nosnippet',
  },
  {
    key: 'Cache-Control',
    value: 'private, no-store, no-cache, must-revalidate',
  },
];

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  async headers() {
    return PROTECTED_SLUGS.flatMap((slug) => [
      { source: `/${slug}`, headers: PRIVATE_NOINDEX_HEADERS },
      { source: `/${slug}/:path*`, headers: PRIVATE_NOINDEX_HEADERS },
    ]);
  },
  async redirects() {
    return [
      {
        source: '/sitemap_index.xml',
        destination: '/sitemap.xml',
        permanent: true,
      },
      {
        source: '/wp-sitemap.xml',
        destination: '/sitemap.xml',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
