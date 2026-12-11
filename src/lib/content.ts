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
}

export interface PostSummary {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  categories: PostCategoryRef[];
  author: Author;
  featuredImage: FeaturedImage | null;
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

const posts = postsData as Post[];
const pages = pagesData as PageData[];
const categories = categoriesData as Category[];
const authors = authorsData as Author[];
const siteConfig = siteData as SiteConfig;

export function getSiteConfig(): SiteConfig {
  return siteConfig;
}

export function getAllPosts(): Post[] {
  return posts;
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
  };
}

export function getAllPostSummaries(): PostSummary[] {
  return posts.map(toPostSummary);
}

export function getRecentPosts(limit = 5): PostSummary[] {
  return posts.slice(0, limit).map(toPostSummary);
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
  return posts
    .filter((p) => p.categories.some((c) => c.slug === slug))
    .map(toPostSummary);
}

export function getAllAuthors(): Author[] {
  return authors;
}

export function getAuthorBySlug(slug: string): Author | undefined {
  return authors.find((a) => a.slug === slug);
}

export function getPostsByAuthor(slug: string): PostSummary[] {
  return posts.filter((p) => p.author.slug === slug).map(toPostSummary);
}
