import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="portal-container" style={{ paddingTop: '64px' }}>
      <div className="empty-state">
        <h2>Página não encontrada</h2>
        <p>O conteúdo que você está procurando não existe ou mudou de endereço.</p>
        <Link href="/" className="portal-btn">
          Voltar para a capa
        </Link>
      </div>
    </div>
  );
}
