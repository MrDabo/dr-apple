import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

/** Loads brands and categories from the database. */
export function useTaxonomy() {
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      supabase.from('brands').select('name').order('name', { ascending: true }),
      supabase.from('categories').select('slug, label').order('label', { ascending: true }),
    ]).then(([brandsRes, categoriesRes]) => {
      if (!active) return;
      setBrands((brandsRes.data ?? []).map((b) => b.name));
      setCategories((categoriesRes.data ?? []).map((c) => ({ id: c.slug, label: c.label })));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return { brands, categories, loading };
}
