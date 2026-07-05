interface LogoProps {
  variant?: 'full' | 'compact' | 'icon';
  className?: string;
  alt?: string;
}

export function Logo({ variant = 'compact', className = '', alt = 'CAROT' }: LogoProps) {
  const src = variant === 'full' ? '/carot-logo-clean.png?v=2' : '/carot-icon.png';

  return (
    <img
      src={src}
      alt={alt}
      className={`inline-block object-contain ${className}`}
    />
  );
}
