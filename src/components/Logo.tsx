import { siteConfig } from '@/data/siteConfig';

/** Centralized logo wordmark. Font is defined once via tailwind `font-logo`. */
export function Logo({
  className = '',
  size = 'text-2xl',
}: {
  className?: string;
  size?: string;
}) {
  return (
    <span className={`font-logo ${size} text-ink ${className}`}>{siteConfig.name}</span>
  );
}
