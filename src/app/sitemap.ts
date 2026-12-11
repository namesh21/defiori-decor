import type { MetadataRoute } from 'next';
import {
  getAllAuthors,
  getAllCategories,
  getAllPages,
  getAllPosts,
} from '@/lib/content';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://defioridecor.com.br';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = BASE_URL.replace(/\/$/, '');

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${base}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
  ];

  const pageEntries: MetadataRoute.Sitemap = getAllPages().map((page) => ({
    url: `${base}/${page.slug}/`,
    lastModified: page.modified ? new Date(page.modified) : new Date(),
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const postEntries: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: `${base}/${post.slug}/`,
    lastModified: post.modified ? new Date(post.modified) : new Date(post.date),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const categoryEntries: MetadataRoute.Sitemap = getAllCategories().map((cat) => ({
    url: `${base}/category/${cat.slug}/`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const authorEntries: MetadataRoute.Sitemap = getAllAuthors().map((author) => ({
    url: `${base}/author/${author.slug}/`,
    lastModified: new Date(),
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
