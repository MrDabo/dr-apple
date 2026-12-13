import { supabase } from '@/lib/supabase';

export function formatNaira(amount) {
  return '₦' + Number(amount || 0).toLocaleString('en-NG');
}

function mapRow(row) {
  return {
    id: row.slug,
    _id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    category: row.category,
    price: Number(row.price),
    condition: row.condition,
    shortDescription: row.short_description ?? '',
    specs: row.specs ?? [],
    images: row.images ?? [],
  };
}

export async function fetchProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function fetchProductBySlug(slug) {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .is('deleted_at', null)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return mapRow(data);
}

export function categoryLabel(categoryId) {
  const labels = {
    phones: 'Phones',
    laptops: 'Laptops',
    chargers: 'Chargers & Power',
    audio: 'Audio',
    accessories: 'Accessories',
  };
  return labels[categoryId] ?? categoryId;
}
