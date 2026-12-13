import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { Reveal } from '@/components/Reveal';
import { categories as fallbackCategories } from '@/data/categories';
import { useProducts } from '@/hooks/useProducts';
import { useTaxonomy } from '@/hooks/useTaxonomy';
import { usePageMeta } from '@/hooks/usePageMeta';

export function ShopPage() {
  usePageMeta(
    'Shop — Dr Apple',
    'Browse phones, laptops, chargers, audio and accessories at Dr Apple, Kano.'
  );

  const { products, loading } = useProducts();
  const { brands, categories } = useTaxonomy();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');

  const categoryParam = params.get('category') ?? 'all';
  const brandParam = params.get('brand') ?? 'all';

  const categoryList = categories.length > 0 ? categories : fallbackCategories.map((c) => ({ id: c.id, label: c.label }));
  const activeCategory = categoryList.some((c) => c.id === categoryParam) ? categoryParam : 'all';
  const activeBrand = brandParam === 'all' || brands.includes(brandParam) ? brandParam : 'all';

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const catOk = activeCategory === 'all' || p.category === activeCategory;
      const brandOk = activeBrand === 'all' || p.brand === activeBrand;
      const q = query.trim().toLowerCase();
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q);
      return catOk && brandOk && searchOk;
    });
  }, [products, activeCategory, activeBrand, query]);

  const setCategory = (id) => {
    const next = new URLSearchParams(params);
    if (id === 'all') next.delete('category');
    else next.set('category', id);
    setParams(next, { replace: true });
  };

  const setBrand = (name) => {
    const next = new URLSearchParams(params);
    if (name === 'all') next.delete('brand');
    else next.set('brand', name);
    setParams(next, { replace: true });
  };

  return (
    <div className="bg-white pt-12">
      <div className="mx-auto max-w-site px-5 pt-10">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
          Shop all products.
        </h1>

        {/* Search */}
        <div className="relative mt-6 max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products or brands"
            className="w-full rounded-full border border-black/10 bg-[#f5f5f7] py-2.5 pl-10 pr-9 text-[14px] text-ink outline-none transition-colors placeholder:text-ink/40 focus:border-accent"
            aria-label="Search products"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Category tabs */}
      <div className="sticky top-12 z-30 mt-8 border-y border-black/5 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-site px-5">
          <div className="no-scrollbar flex gap-2 overflow-x-auto py-3">
            <TabChip
              label="All"
              active={activeCategory === 'all'}
              onClick={() => setCategory('all')}
            />
            {categoryList.map((c) => (
              <TabChip
                key={c.id}
                label={c.label}
                active={activeCategory === c.id}
                onClick={() => setCategory(c.id)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-site px-5 py-10">
        {/* Brand filter — clickable, selected brand is darker */}
        <div className="mb-8 flex flex-wrap items-center gap-x-2 gap-y-2 text-[12px]">
          <span className="mr-1 font-medium text-ink/70">Brands:</span>
          <BrandChip label="All" active={activeBrand === 'all'} onClick={() => setBrand('all')} />
          {brands.map((b) => (
            <BrandChip
              key={b}
              label={b}
              active={activeBrand === b}
              onClick={() => setBrand(b)}
            />
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-square animate-pulse rounded-2xl bg-black/5" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-ink/60">No products match your filters.</p>
            <button
              onClick={() => {
                setQuery('');
                setCategory('all');
                setBrand('all');
              }}
              className="mt-4 text-[13px] text-accent hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {filtered.map((p, i) => (
              <Reveal key={p.id} delay={(i % 6) * 50}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TabChip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] transition-colors ${
        active
          ? 'bg-ink text-white'
          : 'bg-[#f5f5f7] text-ink/70 hover:bg-black/10'
      }`}
    >
      {label}
    </button>
  );
}

function BrandChip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap rounded-full px-3 py-1 text-[12px] transition-colors ${
        active
          ? 'bg-ink font-semibold text-white'
          : 'text-ink/50 hover:bg-black/5 hover:text-ink'
      }`}
    >
      {label}
    </button>
  );
}
