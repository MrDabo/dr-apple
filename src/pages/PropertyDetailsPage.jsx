import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, MapPin, MessageCircle } from 'lucide-react';
import { formatNaira } from '@/lib/properties';
import { siteConfig } from '@/data/siteConfig';
import { usePropertyBySlug } from '@/hooks/usePropertyBySlug';
import { Spinner } from '@/components/Spinner';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useState } from 'react';

export function PropertyDetailsPage() {
  const { slug } = useParams();
  const { property, loading } = usePropertyBySlug(slug);
  const [activeImage, setActiveImage] = useState(0);

  usePageMeta(
    property ? `${property.title} — Dr. Apple Homes` : 'Property — Dr. Apple Homes',
    property ? `${property.title} — ${property.location} — ${formatNaira(property.price)}` : undefined
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center pt-12">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 pt-12 text-center">
        <h1 className="text-xl font-semibold text-ink">Property not found</h1>
        <Link to="/homes" className="mt-4 text-[14px] text-accent hover:underline">
          ← Back to Homes
        </Link>
      </div>
    );
  }

  const message = `Hi Dr Apple, I'm interested in the property "${property.title}" at ${property.location} (${formatNaira(property.price)}).`;
  const whatsappUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <div className="bg-white pt-12">
      <div className="mx-auto max-w-site px-5 pt-6">
        <Link
          to="/homes"
          className="inline-flex items-center gap-1 text-[13px] text-ink/60 hover:text-ink"
        >
          <ChevronLeft size={15} /> Homes
        </Link>
      </div>

      <div className="mx-auto grid max-w-site grid-cols-1 gap-8 px-5 py-8 md:grid-cols-2 md:gap-12">
        {/* Images */}
        <div>
          <div className="overflow-hidden rounded-2xl bg-[#f5f5f7]">
            {property.images[activeImage] ? (
              <img
                src={property.images[activeImage]}
                alt={property.title}
                className="aspect-[4/3] w-full object-cover"
                loading="eager"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center text-ink/30">
                <MapPin size={36} />
              </div>
            )}
          </div>
          {property.images.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-3">
              {property.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`overflow-hidden rounded-xl border-2 transition-colors ${
                    i === activeImage ? 'border-ink' : 'border-transparent'
                  }`}
                  aria-label={`View image ${i + 1}`}
                >
                  <img src={img} alt="" className="h-16 w-16 object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="md:pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-accent-50 px-3 py-1 text-[12px] font-semibold text-accent-600">
              {property.propertyType}
            </span>
            {property.available ? (
              <span className="rounded-full bg-green-50 px-3 py-1 text-[12px] font-medium text-green-600">
                Available
              </span>
            ) : (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-[12px] font-medium text-amber-600">
                Currently unavailable
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {property.title}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-[14px] text-ink/60">
            <MapPin size={15} />
            {property.location}
          </p>
          <p className="mt-4 text-2xl font-semibold text-ink sm:text-3xl">
            {formatNaira(property.price)}
          </p>

          {property.description && (
            <p className="mt-6 whitespace-pre-line text-[15px] leading-relaxed text-ink/70">
              {property.description}
            </p>
          )}

          <div className="mt-8">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-8 py-3 text-[15px] font-medium text-white transition-opacity hover:opacity-90"
            >
              <MessageCircle size={16} className="opacity-60" />
              Enquire
            </a>
            <p className="mt-2 text-[12px] text-ink/45">Continues on WhatsApp</p>
          </div>
        </div>
      </div>
    </div>
  );
}
