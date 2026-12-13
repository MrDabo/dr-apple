import { useEffect, useState } from 'react';
import { fetchProperties } from '@/lib/properties';

export function useProperties(includeUnavailable = false) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetchProperties({ includeUnavailable })
      .then((data) => {
        if (active) {
          setProperties(data);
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
  }, [includeUnavailable]);

  return { properties, loading, error };
}
