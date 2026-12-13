import { Link } from 'react-router-dom';
import { siteConfig } from '@/data/siteConfig';

const socialIcons = {
  X: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.91l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  Facebook: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M24 12.073C24 5.405 18.627.001 12 .001S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  ),
  Instagram: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  ),
  TikTok: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.87-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  ),
  Threads: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M12.186 24h-.007c-3.581-.024-6.334-1.165-8.184-3.393C2.224 18.391 1.292 15.56 1.28 12.01v-.017c.012-3.55.943-6.382 2.715-8.596C5.846 1.166 8.6.024 12.18 0h.014c2.746.02 5.043.726 6.826 2.098 1.677 1.29 2.855 3.075 3.534 5.344l-2.04.69c-1.343-3.935-4.142-5.96-8.33-6.013-2.92.022-5.097.928-6.476 2.693C4.2 6.582 3.435 9.022 3.425 12c.01 2.978.775 5.42 2.283 7.086 1.38 1.765 3.557 2.671 6.476 2.693 2.504-.02 4.165-.742 5.262-2.29.65-.92 1.092-2.12 1.32-3.59l2.066.265c-.293 1.92-.881 3.555-1.75 4.866-1.464 2.21-3.745 3.34-6.882 3.465-.183.01-.37.013-.56.013z" />
    </svg>
  ),
};

export function Footer() {
  return (
    <footer className="border-t border-black/5 bg-[#f5f5f7]">
      <div className="mx-auto max-w-site px-5 py-10">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:justify-between sm:text-left">
          <div>
            <Link to="/" className="font-logo text-2xl text-ink">
              {siteConfig.name}
            </Link>
            <p className="mt-2 text-xs text-ink/60">{siteConfig.tagline}</p>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-ink/70">
            <Link to="/shop" className="hover:text-ink">Shop</Link>
            <Link to="/homes" className="hover:text-ink">Homes</Link>
            <Link to="/about" className="hover:text-ink">About</Link>
            <Link to="/contact" className="hover:text-ink">Contact</Link>
          </nav>

          <div className="flex items-center gap-4">
            {siteConfig.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="text-ink/60 transition-colors hover:text-ink"
              >
                {socialIcons[s.label]}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 border-t border-black/5 pt-6 text-center text-[11px] text-ink/45">
          <p>
            {siteConfig.location.label} · {siteConfig.hours}
          </p>
          <p className="mt-1">
            {siteConfig.name} is an independent gadget shop in Kano. Not an authorized Apple reseller.
          </p>
        </div>
      </div>
    </footer>
  );
}
