import { supabase } from '@/lib/supabase';

export const PROPERTY_TYPES = [
  'Self-Contained',
  'Mini Flat',
  '1 Bedroom Apartment',
  '2 Bedroom Apartment',
  '3 Bedroom Apartment',
  'Duplex',
  'Penthouse',
  'Bungalow',
  'Mansion',
  'Studio Apartment',
  'Terrace House',
];

export function formatNaira(amount) {
  return '₦' + Number(amount || 0).toLocaleString('en-NG');
}

function mapRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    location: row.location,
    price: Number(row.price),
    propertyType: row.property_type,
    description: row.description ?? '',
    images: row.images ?? [],
    available: row.available,
  };
}

export async function fetchProperties({ includeUnavailable = false } = {}) {
  let query = supabase.from('properties').select('*').order('created_at', { ascending: false });
  if (!includeUnavailable) query = query.eq('available', true);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function fetchPropertyBySlug(slug) {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return data ? mapRow(data) : null;
}
