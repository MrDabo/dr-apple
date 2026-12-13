import { useEffect } from 'react';

/** Adds noindex,nofollow robots meta tag for admin pages. */
export function useNoindex() {
  useEffect(() => {
    let tag = document.querySelector('meta[name="robots"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', 'robots');
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', 'noindex, nofollow');
    return () => {
      // Restore default for public pages
      tag!.setAttribute('content', 'index, follow');
    };
  }, []);
}
