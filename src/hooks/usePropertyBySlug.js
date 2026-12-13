import { useEffect, useState } from 'react';
import { fetchPropertyBySlug } from '@/lib/properties';

export function usePropertyBySlug(slug) {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) {
      setProperty(null);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchPropertyBySlug(slug)
      .then((data) => {
        if (active) {
          setProperty(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return { property, loading, error };
}
