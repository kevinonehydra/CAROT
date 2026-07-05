interface LogoProps {
  variant?: 'full' | 'compact' | 'icon';
  className?: string;
  alt?: string;
}

export function Logo({ variant = 'compact', className = '', alt = 'CAROT' }: LogoProps) {
  const src = variant === 'full' ? '/carot-logo-full.png' : '/carot-icon.png';

  return (
    <img
      src={src}
      alt={alt}
      className={`inline-block object-contain ${className}`}
    />
  );
}
