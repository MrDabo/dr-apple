import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';

/**
 * Header logo that morphs from the Dr. Apple wordmark into the Homes
 * wordmark when on /homes. Uses a crossfade/scale transition; if a
 * HOMES_LOGO_IMAGE is later supplied, it will fade in over the text.
 */
const HOMES_LOGO_IMAGE = null; // Set to an image URL when the user provides the Homes logo

export function HomesLogo() {
  return (
    <span className="relative inline-flex h-8 items-center overflow-hidden">
      <span
        className="font-logo text-2xl leading-none text-ink transition-all duration-500 ease-out"
        style={{ opacity: 0, transform: 'translateX(-8px)', position: 'absolute', left: 0 }}
        aria-hidden="true"
      >
        {siteConfig.name}
      </span>
      <span
        className="inline-flex items-center gap-1.5 transition-all duration-500 ease-out"
        style={{ opacity: 1, transform: 'translateX(0)' }}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-ink text-white">
          <Building2 size={14} />
        </span>
        <span className="font-logo text-2xl leading-none text-ink">
          {siteConfig.name} <span className="text-accent">Homes</span>
        </span>
      </span>
    </span>
  );
}

export function LogoMorph({ className = '' }) {
  const location = useLocation();
  const isHomes = location.pathname.startsWith('/homes');
  const [mounted, setMounted] = useState(isHomes);

  useEffect(() => {
    setMounted(isHomes);
  }, [isHomes]);

  if (!isHomes) {
    return (
      <span className={`font-logo text-2xl leading-none text-ink transition-opacity duration-500 ${className}`}>
        {siteConfig.name}
      </span>
    );
  }

  return (
    <span className={`relative inline-flex h-8 items-center ${className}`}>
      {/* Dr. Apple text fades/slides out */}
      <span
        className="font-logo text-2xl leading-none text-ink transition-all duration-500 ease-out"
        style={{ opacity: mounted ? 0 : 1, transform: mounted ? 'translateX(-10px)' : 'translateX(0)', position: 'absolute', left: 0 }}
        aria-hidden="true"
      >
        {siteConfig.name}
      </span>
      {/* Homes mark fades/slides in */}
      <span
        className="inline-flex items-center gap-1.5 transition-all duration-500 ease-out"
        style={{ opacity: mounted ? 1 : 0, transform: mounted ? 'translateX(0)' : 'translateX(10px)' }}
      >
        {HOMES_LOGO_IMAGE ? (
          <img src={HOMES_LOGO_IMAGE} alt={`${siteConfig.name} Homes`} className="h-7 w-auto object-contain" />
        ) : (
          <>
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-ink text-white">
              <Building2 size={14} />
            </span>
            <span className="font-logo text-2xl leading-none text-ink">
              {siteConfig.name} <span className="text-accent">Homes</span>
            </span>
          </>
        )}
      </span>
    </span>
  );
}
