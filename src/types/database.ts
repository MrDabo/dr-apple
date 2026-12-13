export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  condition: 'New' | 'Used';
  short_description: string | null;
  specs: { label: string; value: string }[];
  images: string[];
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ProfileRow = {
  id: string;
  username: string;
  role: 'owner' | 'admin';
  created_at: string;
};

export type ActivityRow = {
  id: string;
  admin_id: string | null;
  action: string;
  product_id: string | null;
  product_name: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  created_at: string;
};

export type AdminRole = 'owner' | 'admin';
