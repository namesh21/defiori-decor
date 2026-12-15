'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface PasswordGateProps {
  slug: string;
}

export function PasswordGate({ slug }: PasswordGateProps) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/unlock-post/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Senha incorreta.');
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError('Não foi possível validar a senha. Tente novamente.');
      setLoading(false);
    }
  }

  return (
    <section className="password-gate" aria-label="Conteúdo protegido por senha">
      <div className="password-gate__card">
        <span className="password-gate__eyebrow">Acesso Restrito</span>
        <h1 className="password-gate__title">Conteúdo protegido por senha</h1>
        <p className="password-gate__desc">
          Esta página é privada e não está disponível para acesso público.
          Informe a senha de autorização para visualizar o conteúdo.
        </p>

        <form onSubmit={handleSubmit} className="password-gate__form">
          <label htmlFor="private-post-password" className="password-gate__label">
            Senha de acesso
          </label>
          <input
            id="private-post-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Digite a senha"
            className="password-gate__input"
            autoComplete="current-password"
            required
          />
          {error && (
            <p className="password-gate__error" role="alert">
              {error}
            </p>
          )}
          <div className="password-gate__actions">
            <button
              type="submit"
              className="local-quote-form__btn"
              disabled={loading}
            >
              {loading ? 'Verificando...' : 'Desbloquear conteúdo →'}
            </button>
            <Link href="/" className="password-gate__back">
              Voltar ao portal
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}

export function LockPostButton() {
  const router = useRouter();
  const [locking, setLocking] = useState(false);

  async function handleLock() {
    setLocking(true);
    await fetch('/api/unlock-post/', { method: 'DELETE' });
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLock}
      disabled={locking}
      className="filter-pill"
    >
      {locking ? 'Bloqueando...' : 'Bloquear novamente'}
    </button>
  );
}
