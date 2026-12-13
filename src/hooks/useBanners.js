import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function useBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase
      .from('banners')
      .select('*')
      .order('sort_order', { ascending: true })
      .then(({ data }) => {
        if (active) {
          setBanners(data ?? []);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return { banners, loading };
}
