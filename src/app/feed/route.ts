import { SITE_URL, buildMetaDescription, getPublicPosts, getSiteConfig } from '@/lib/content';

export const dynamic = 'force-static';

function escapeXml(str = ''): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const site = getSiteConfig();
  const posts = getPublicPosts().slice(0, 30);

  const itemsXml = posts
    .map((post) => {
      const link = `${SITE_URL}/${post.slug}/`;
      const pubDate = new Date(post.date).toUTCString();
      const desc = buildMetaDescription(post.excerpt, post.title, 240);
      const cats = post.categories
        .map((c) => `      <category>${escapeXml(c.name)}</category>`)
        .join('\n');

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(desc)}</description>
${cats}
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)}</title>
    <link>${SITE_URL}/</link>
    <description>${escapeXml(site.tagline)}</description>
    <language>pt-BR</language>
    <atom:link href="${SITE_URL}/feed/" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
