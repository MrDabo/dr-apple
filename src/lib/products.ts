import { supabase } from '@/lib/supabase';
import type { ProductRow } from '@/types/database';

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  condition: 'New' | 'Used';
  shortDescription: string;
  specs: { label: string; value: string }[];
  images: string[];
};

export function formatNaira(amount: number): string {
  return '₦' + amount.toLocaleString('en-NG');
}

function mapRow(row: ProductRow): Product {
  return {
    id: row.slug,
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

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data as ProductRow[]).map(mapRow);
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .is('deleted_at', null)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return mapRow(data as ProductRow);
}

export function categoryLabel(categoryId: string): string {
  const labels: Record<string, string> = {
    phones: 'Phones',
    laptops: 'Laptops',
    chargers: 'Chargers & Power',
    audio: 'Audio',
    accessories: 'Accessories',
  };
  return labels[categoryId] ?? categoryId;
}
