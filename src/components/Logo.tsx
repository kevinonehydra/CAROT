import carotLogoFull from '@/assets/carot-logo-full.png.asset.json';
import carotIcon from '@/assets/carot-icon-transparent.png.asset.json';

interface LogoProps {
  variant?: 'full' | 'compact' | 'icon';
  className?: string;
  alt?: string;
}

const assetUrl = (asset: { url?: string }) => asset?.url || '';

export function Logo({ variant = 'compact', className = '', alt = 'CAROT' }: LogoProps) {
  const fullUrl = assetUrl(carotLogoFull);
  const iconUrl = assetUrl(carotIcon);

  if (variant === 'icon') {
    return (
      <img
        src={iconUrl}
        alt={alt}
        className={`inline-block object-contain ${className}`}
      />
    );
  }

  if (variant === 'full') {
    return (
      <img
        src={fullUrl}
        alt={alt}
        className={`inline-block object-contain ${className}`}
      />
    );
  }

  // compact: icon by default, can still be swapped to full in dark contexts
  return (
    <img
      src={iconUrl}
      alt={alt}
      className={`inline-block object-contain ${className}`}
    />
  );
}
