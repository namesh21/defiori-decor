export default function BrandLogo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className={`brand-wordmark brand-wordmark--${size}`}>
      <span className="brand-wordmark__main">DEFIOR</span>
      <span className="brand-wordmark__sub">
        <span className="brand-wordmark__rule" aria-hidden="true" />
        <span>DECOR</span>
        <span className="brand-wordmark__rule" aria-hidden="true" />
      </span>
    </span>
  );
}
