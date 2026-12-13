import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import { PROPERTY_TYPES, formatNaira } from '@/lib/properties';
import { useProperties } from '@/hooks/useProperties';
import { Reveal } from '@/components/Reveal';
import { Spinner } from '@/components/Spinner';
import { usePageMeta } from '@/hooks/usePageMeta';

export function HomesPage() {
  usePageMeta(
    'Dr. Apple Homes — Find a home in Kano',
    'Browse self-contained units, flats, duplexes, penthouses and more with Dr. Apple Homes.'
  );

  const { properties, loading, error } = useProperties();
  const [activeType, setActiveType] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = properties.filter((p) => {
    const typeOk = activeType === 'All' || p.propertyType === activeType;
    const q = query.trim().toLowerCase();
    const searchOk = !q || p.title.toLowerCase().includes(q) || p.location.toLowerCase().includes(q);
    return typeOk && searchOk;
  });

  return (
    <div className="bg-white pt-12">
      {/* Hero */}
      <div className="mx-auto max-w-site px-5 pt-10">
        <p className="text-[12px] font-semibold uppercase tracking-widest text-accent-600">
          Dr. Apple Homes
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
          Find a place to call home.
        </h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink/65">
          Rent or buy across Kano — self-contained units, mini flats, duplexes,
          penthouses and more. Every listing is verified by our team.
        </p>
      </div>

      {/* Type filters */}
      <div className="sticky top-12 z-30 mt-8 border-y border-black/5 bg-white/80 backdrop-blur-md">
        <div className="mx-auto max-w-site px-5">
          <div className="no-scrollbar flex gap-2 overflow-x-auto py-3">
            {['All', ...PROPERTY_TYPES].map((t) => (
              <button
                key={t}
                onClick={() => setActiveType(t)}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] transition-colors ${
                  activeType === t
                    ? 'bg-ink text-white'
                    : 'bg-[#f5f5f7] text-ink/70 hover:bg-black/10'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-site px-5 py-10">
        {/* Search */}
        <div className="relative max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or location"
            className="w-full rounded-full border border-black/10 bg-[#f5f5f7] py-2.5 pl-10 pr-4 text-[14px] text-ink outline-none transition-colors placeholder:text-ink/40 focus:border-accent"
            aria-label="Search properties"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner className="h-7 w-7" />
          </div>
        ) : error ? (
          <div className="py-20 text-center">
            <p className="text-ink/60">We could not load the listings. Please try again shortly.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-ink/60">No homes match your filters yet.</p>
            <button
              onClick={() => {
                setActiveType('All');
                setQuery('');
              }}
              className="mt-4 text-[13px] text-accent hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
            {filtered.map((p, i) => (
              <Reveal key={p.id} delay={(i % 6) * 50}>
                <PropertyCard property={p} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function PropertyCard({ property }) {
  return (
    <Link
      to={`/homes/${property.slug}`}
      className="group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-md"
    >
      <div className="aspect-[4/3] overflow-hidden bg-[#f5f5f7]">
        {property.images[0] ? (
          <img
            src={property.images[0]}
            alt={property.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-ink/30">
            <MapPin size={28} />
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-semibold text-ink">{property.title}</h3>
          <span className="shrink-0 rounded-full bg-accent-50 px-2.5 py-0.5 text-[11px] font-semibold text-accent-600">
            {property.propertyType}
          </span>
        </div>
        <p className="mt-1 flex items-center gap-1 text-[13px] text-ink/55">
          <MapPin size={13} />
          {property.location}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-[15px] font-semibold text-ink">{formatNaira(property.price)}</p>
          <span className="text-[13px] font-medium text-accent group-hover:underline">
            Details →
          </span>
        </div>
        {!property.available && (
          <p className="mt-2 inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-600">
            Currently unavailable
          </p>
        )}
      </div>
    </Link>
  );
}
