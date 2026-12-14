import type { MetadataRoute } from 'next';
import {
  SITE_URL,
  getAllAuthors,
  getAllCategories,
  getAllPages,
  getCategoryLastModified,
  getLatestPostDate,
  getPostsByCategory,
  getPublicPosts,
} from '@/lib/content';

export default function sitemap(): MetadataRoute.Sitemap {
  const latestDate = getLatestPostDate();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: latestDate,
      changeFrequency: 'daily',
      priority: 1,
    },
  ];

  const pageEntries: MetadataRoute.Sitemap = getAllPages().map((page) => ({
    url: `${SITE_URL}/${page.slug}/`,
    lastModified: page.modified ? new Date(page.modified) : latestDate,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const postEntries: MetadataRoute.Sitemap = getPublicPosts().map((post) => ({
    url: `${SITE_URL}/${post.slug}/`,
    lastModified: post.modified ? new Date(post.modified) : new Date(post.date),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // Only include non-empty categories in sitemap.xml (prevents Soft-404 / thin content warnings in Search Console)
  const categoryEntries: MetadataRoute.Sitemap = getAllCategories()
    .filter((cat) => getPostsByCategory(cat.slug).length > 0)
    .map((cat) => ({
      url: `${SITE_URL}/category/${cat.slug}/`,
      lastModified: getCategoryLastModified(cat.slug),
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

  const authorEntries: MetadataRoute.Sitemap = getAllAuthors().map((author) => ({
    url: `${SITE_URL}/author/${author.slug}/`,
    lastModified: latestDate,
    changeFrequency: 'weekly',
    priority: 0.5,
  }));

  return [
    ...staticEntries,
    ...pageEntries,
    ...categoryEntries,
    ...authorEntries,
    ...postEntries,
  ];
}
