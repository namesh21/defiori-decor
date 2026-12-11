'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { PostSummary } from '@/lib/content';

interface SidebarProps {
  recentPosts: PostSummary[];
}

export default function Sidebar({ recentPosts }: SidebarProps) {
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
    <aside className="c-sidebar" aria-label="Barra lateral">
      <div className="c-widget">
        <form onSubmit={handleSubmit} role="search">
          <label htmlFor="sidebar-search" className="c-widget__label">
            Pesquisar
          </label>
          <div className="c-search-form">
            <input
              id="sidebar-search"
              type="search"
              name="s"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className="c-search-form__input"
              aria-label="Pesquisar no blog"
            />
            <button type="submit" className="c-search-form__btn">
              Pesquisar
            </button>
          </div>
        </form>
      </div>

      <div className="c-widget">
        <h2 className="c-widget__title">Posts recentes</h2>
        <ul className="c-recent-list">
          {recentPosts.map((post) => (
            <li key={post.id} className="c-recent-list__item">
              <Link href={`/${post.slug}/`} className="c-recent-list__link">
                {post.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
