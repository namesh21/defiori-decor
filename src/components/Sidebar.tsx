'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { PostSummary, Category } from '@/lib/content';

interface SidebarProps {
  recentPosts: PostSummary[];
  popularCategories: Category[];
}

export default function Sidebar({
  recentPosts,
  popularCategories,
}: SidebarProps) {
  const router = useRouter();
  const [term, setTerm] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = term.trim();
    if (cleaned) {
      router.push(`/?s=${encodeURIComponent(cleaned)}`);
    } else {
      router.push('/');
    }
  }

  return (
    <aside className="portal-sidebar" aria-label="Barra lateral">
      <div className="sidebar-card">
        <h2 className="sidebar-card__title">Pesquisar no Portal</h2>
        <form onSubmit={handleSubmit} role="search" className="sidebar-search">
          <input
            type="search"
            name="s"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Ex: quarto, reforma..."
            className="sidebar-search__input"
            aria-label="Pesquisar no portal"
          />
          <button type="submit" className="sidebar-search__btn">
            Ir
          </button>
        </form>
      </div>

      <div className="sidebar-card">
        <h2 className="sidebar-card__title">Leituras Recentes</h2>
        <ol className="numbered-list">
          {recentPosts.map((post, idx) => (
            <li key={post.id} className="numbered-list__item">
              <span className="numbered-list__num">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <Link href={`/${post.slug}/`} className="numbered-list__link">
                {post.title}
              </Link>
            </li>
          ))}
        </ol>
      </div>

      {popularCategories.length > 0 && (
        <div className="sidebar-card">
          <h2 className="sidebar-card__title">Explorar Temas</h2>
          <div className="sidebar-tags">
            {popularCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}/`}
                className="sidebar-tag"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
