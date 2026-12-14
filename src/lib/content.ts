import postsData from '@/data/posts.json';
import pagesData from '@/data/pages.json';
import categoriesData from '@/data/categories.json';
import authorsData from '@/data/authors.json';
import siteData from '@/data/site.json';

export interface PostCategoryRef {
  id: number;
  name: string;
  slug: string;
}

export interface Author {
  id: number;
  name: string;
  slug: string;
}

export interface FeaturedImage {
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Post {
  id: number;
  slug: string;
  date: string;
  modified: string;
  title: string;
  excerpt: string;
  content: string;
  categories: PostCategoryRef[];
  author: Author;
  featuredImage: FeaturedImage | null;
  faq?: FaqItem[];
  noindex?: boolean;
  localLeadCta?: boolean;
}

export interface PostSummary {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  categories: PostCategoryRef[];
  author: Author;
  featuredImage: FeaturedImage | null;
  readingTime: number;
}

export interface PageData {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  modified: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
}

export interface SiteConfig {
  name: string;
  tagline: string;
  logo: string;
  icon150: string;
  icon300: string;
  navMenu: { label: string; slug: string }[];
  footerLinks: { label: string; href: string }[];
}

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://defioridecor.com.br'
).replace(/\/$/, '');

export const DEFAULT_OG_IMAGE = '/editorial/hero-editorial.jpg';

const posts = postsData as Post[];
const pages = pagesData as PageData[];
const categories = categoriesData as Category[];
const authors = authorsData as Author[];
const siteConfig = siteData as SiteConfig;

export function getWordCount(html = ''): number {
  const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return plain ? plain.split(' ').length : 0;
}

export function estimateReadingTime(html = ''): number {
  const words = getWordCount(html);
  return Math.max(2, Math.round(words / 210));
}

export function buildMetaDescription(
  raw = '',
  fallback = 'Portal editorial de decoração minimalista, arquitetura de interiores e dicas para transformar sua casa.',
  maxLen = 155
): string {
  const cleaned = (raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[(?:\u2026|\.{3})\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const source = cleaned.length >= 20 ? cleaned : fallback;
  if (source.length <= maxLen) return source;

  const sliced = source.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = (lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).replace(
    /[,;:\-–—]+$/,
    ''
  );
  return `${trimmed}…`;
}

export function getAllPosts(): Post[] {
  return posts;
}

export function getPublicPosts(): Post[] {
  return posts.filter((p) => !p.noindex);
}

export function getLatestPostDate(): Date {
  const latest = getPublicPosts()[0];
  return latest?.modified
    ? new Date(latest.modified)
    : latest?.date
      ? new Date(latest.date)
      : new Date();
}

export function getCategoryLastModified(slug: string): Date {
  const match = getPublicPosts().find((p) => p.categories.some((c) => c.slug === slug));
  return match?.modified
    ? new Date(match.modified)
    : match?.date
      ? new Date(match.date)
      : getLatestPostDate();
}

export function getSiteConfig(): SiteConfig {
  return siteConfig;
}

export function toPostSummary(post: Post): PostSummary {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    categories: post.categories,
    author: post.author,
    featuredImage: post.featuredImage,
    readingTime: estimateReadingTime(post.content),
  };
}

export function getAllPostSummaries(): PostSummary[] {
  return getPublicPosts().map(toPostSummary);
}

export function getRecentPosts(limit = 5): PostSummary[] {
  return getPublicPosts().slice(0, limit).map(toPostSummary);
}

const DECOR_FEATURE_SLUGS = new Set([
  'decoracao',
  'quartos',
  'apartamento',
  'reformas',
  'iluminacao',
  'banheiro',
  'cortinas',
  'sala',
  'moveis',
]);

export function getFeaturedDecorPosts(limit = 3): PostSummary[] {
  const publicPosts = getPublicPosts();
  const curated = publicPosts.filter(
    (p) =>
      Boolean(p.featuredImage?.url) &&
      p.categories.some((c) => DECOR_FEATURE_SLUGS.has(c.slug))
  );
  if (curated.length >= limit) {
    return curated.slice(0, limit).map(toPostSummary);
  }
  const ids = new Set(curated.map((p) => p.id));
  const fallback = publicPosts.filter(
    (p) => !ids.has(p.id) && Boolean(p.featuredImage?.url)
  );
  return [...curated, ...fallback].slice(0, limit).map(toPostSummary);
}

export function getRelatedPosts(post: Post, limit = 3): PostSummary[] {
  const publicPosts = getPublicPosts();
  const catSlugs = new Set(post.categories.map((c) => c.slug));
  const sameCat = publicPosts.filter(
    (p) => p.id !== post.id && p.categories.some((c) => catSlugs.has(c.slug))
  );
  const picked: Post[] = [...sameCat.slice(0, limit)];
  if (picked.length < limit) {
    const pickedIds = new Set([post.id, ...picked.map((p) => p.id)]);
    for (const candidate of publicPosts) {
      if (!pickedIds.has(candidate.id)) {
        picked.push(candidate);
        pickedIds.add(candidate.id);
        if (picked.length >= limit) break;
      }
    }
  }
  return picked.map(toPostSummary);
}

export function getPostBySlug(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export function getAllPages(): PageData[] {
  return pages;
}

export function getPageBySlug(slug: string): PageData | undefined {
  return pages.find((pg) => pg.slug === slug);
}

export function getAllCategories(): Category[] {
  return categories;
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getPostsByCategory(slug: string): PostSummary[] {
  return getPublicPosts()
    .filter((p) => p.categories.some((c) => c.slug === slug))
    .map(toPostSummary);
}

export function getPopularCategories(limit = 8): Category[] {
  return [...categories]
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function getAllAuthors(): Author[] {
  return authors;
}

export function getAuthorBySlug(slug: string): Author | undefined {
  return authors.find((a) => a.slug === slug);
}

export function getPostsByAuthor(slug: string): PostSummary[] {
  return getPublicPosts()
    .filter((p) => p.author.slug === slug)
    .map(toPostSummary);
}
