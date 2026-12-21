import { BedDouble, Bath, Maximize2, ArrowUpRight } from 'lucide-react';
import { Property, getWhatsAppUrl } from '../data/properties';
import { PropertyImage } from './PropertyImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface PropertyCardProps {
  property: Property;
  onViewDetails: (property: Property) => void;
}

export function PropertyCard({ property, onViewDetails }: PropertyCardProps) {
  const enquiryMessage = `Hello Crisp International Properties, I would like to enquire about "${property.title}" in ${property.location} listed at ${property.priceLabel}.`;

  return (
    <article className="group flex flex-col bg-[#111110] border border-white/10 hover:border-[#C9A227]/45 transition-colors duration-200 overflow-hidden">
      {/* Clickable Photo Frame */}
      <button
        type="button"
        onClick={() => onViewDetails(property)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#161513] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C9A227]"
        aria-label={`View details for ${property.title}`}
      >
        <PropertyImage
          src={property.image}
          alt={`${property.title} in ${property.location}, Nairobi`}
          objectPosition={property.imagePosition}
          scale={property.imageScale}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
        />
        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
          <span className="font-sans text-lg sm:text-xl font-semibold text-[#F5F3EE] tabular-nums tracking-tight drop-shadow-sm">
            {property.priceLabel}
          </span>
        </div>
      </button>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-6">
        {/* Quiet Unboxed Metadata Line */}
        <div className="flex items-center gap-2 text-xs text-[#C9A227] tracking-wide mb-2.5">
          <span className="font-medium">{property.location}</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span className="text-[#A9A49A]">{property.type}</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span className="text-[#A9A49A]">{property.status}</span>
        </div>

        {/* Title */}
        <h3 className="font-display text-2xl font-semibold text-[#F5F3EE] leading-tight group-hover:text-[#DFB83A] transition-colors">
          <button
            type="button"
            onClick={() => onViewDetails(property)}
            className="text-left focus-visible:outline-none focus-visible:underline"
          >
            {property.title}
          </button>
        </h3>

        <p className="mt-2.5 text-sm text-[#A9A49A] leading-relaxed line-clamp-2">
          {property.shortDescription}
        </p>

        {/* Key Specs Row */}
        <div className="mt-5 pt-4 border-t border-white/8 flex items-center justify-between gap-3 text-xs text-[#DDD8CE] tabular-nums">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <BedDouble className="w-3.5 h-3.5 text-[#C9A227] shrink-0" />
            {property.bedrooms} Beds
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Bath className="w-3.5 h-3.5 text-[#C9A227] shrink-0" />
            {property.bathrooms} Baths
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Maximize2 className="w-3.5 h-3.5 text-[#C9A227] shrink-0" />
            {property.sizeSqFt}
          </span>
        </div>

        {/* Card Action Buttons */}
        <div className="mt-5 pt-4 border-t border-white/8 grid grid-cols-2 gap-3 mt-auto">
          <button
            type="button"
            onClick={() => onViewDetails(property)}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold tracking-wide text-[#F5F3EE] border border-white/20 hover:border-[#C9A227] hover:text-[#DFB83A] rounded-sm transition-colors whitespace-nowrap"
          >
            View Details
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>
          <a
            href={getWhatsAppUrl(enquiryMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold tracking-wide text-white bg-[#25D366] hover:bg-[#22BF5B] rounded-full transition-colors whitespace-nowrap"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            WhatsApp Enquire
          </a>
        </div>
      </div>
    </article>
  );
}
