import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="o-grid">
      <div className="c-empty-state">
        <h1 style={{ marginTop: 0, marginBottom: '12px', fontSize: '28px' }}>
          Página não encontrada
        </h1>
        <p>O conteúdo que você está procurando não existe ou foi movido.</p>
        <Link href="/" className="c-btn">
          Voltar para a página inicial
        </Link>
      </div>
    </div>
  );
}
