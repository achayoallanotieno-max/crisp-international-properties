import { useState, useEffect } from 'react';
import {
  X,
  BedDouble,
  Bath,
  Maximize2,
  MapPin,
  Check,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Property, CONTACT, getWhatsAppUrl } from '../data/properties';
import { PropertyImage } from './PropertyImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface PropertyModalProps {
  property: Property | null;
  onClose: () => void;
  onScheduleViewing: (property: Property) => void;
}

export function PropertyModal({
  property,
  onClose,
  onScheduleViewing,
}: PropertyModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [property?.id]);

  useEffect(() => {
    if (!property) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % property.gallery.length);
      } else if (event.key === 'ArrowLeft') {
        setActiveIndex(
          (prev) => (prev - 1 + property.gallery.length) % property.gallery.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [property, onClose]);

  if (!property) return null;

  const activePhoto = property.gallery[activeIndex] ?? property.gallery[0];
  const enquiryMessage = `Hello Crisp International Properties, I am interested in "${property.title}" (${property.location}, ${property.priceLabel}). Please share availability and viewing options.`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative w-full max-w-5xl max-h-[92vh] bg-[#0F0F0E] border border-[#C9A227]/30 overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Top Bar inside Modal */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-8 py-4 bg-[#0F0F0E]/95 backdrop-blur-md border-b border-white/10">
          <div className="flex items-center gap-2 text-xs text-[#C9A227] truncate">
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
          <button
            type="button"
            onClick={onClose}
            aria-label="Close property details"
            className="inline-flex items-center justify-center w-9 h-9 text-[#F5F3EE] border border-white/15 hover:border-[#C9A227] hover:text-[#DFB83A] rounded-sm transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Large Gallery Section */}
        <div className="relative aspect-[16/9] sm:aspect-[21/10] w-full bg-[#151412] overflow-hidden">
          <PropertyImage
            src={activePhoto.src}
            alt={`${property.title} — ${activePhoto.caption}`}
            objectPosition={activePhoto.objectPosition}
            loading="eager"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
          />

          {/* Photo Controls */}
          {property.gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (prev) =>
                      (prev - 1 + property.gallery.length) %
                      property.gallery.length
                  )
                }
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-black/65 hover:bg-[#C9A227] text-white hover:text-[#080808] border border-white/20 rounded-sm transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev + 1) % property.gallery.length)
                }
                aria-label="Next photo"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-black/65 hover:bg-[#C9A227] text-white hover:text-[#080808] border border-white/20 rounded-sm transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2">
            <span className="text-xs sm:text-sm text-[#F5F3EE]/90 font-medium">
              {activePhoto.caption}
            </span>
            <span className="text-xs text-[#DDD8CE] tabular-nums">
              {activeIndex + 1} / {property.gallery.length}
            </span>
          </div>
        </div>

        {/* Thumbnail Strip */}
        <div className="flex items-center gap-3 px-5 sm:px-8 py-4 bg-[#0B0B0A] border-b border-white/8 overflow-x-auto">
          {property.gallery.map((item, idx) => (
            <button
              key={item.caption}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative w-28 sm:w-32 aspect-[16/10] shrink-0 overflow-hidden border transition-all ${
                idx === activeIndex
                  ? 'border-[#C9A227] opacity-100'
                  : 'border-white/10 opacity-55 hover:opacity-90'
              }`}
              aria-label={`View image: ${item.caption}`}
            >
              <PropertyImage
                src={item.src}
                alt={item.caption}
                objectPosition={item.objectPosition}
              />
            </button>
          ))}
        </div>

        {/* Property Information */}
        <div className="p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10">
            <div>
              <h2
                id="property-modal-title"
                className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F3EE] leading-tight"
              >
                {property.title}
              </h2>
              <p className="mt-2 inline-flex items-center gap-2 text-sm text-[#A9A49A]">
                <MapPin className="w-4 h-4 text-[#C9A227] shrink-0" />
                {property.neighborhoodNote}, {property.location}, Nairobi
              </p>
            </div>

            <div className="md:text-right">
              <p className="text-xs text-[#A9A49A] tracking-wide mb-1">
                Guide Price
              </p>
              <p className="text-2xl sm:text-3xl font-semibold text-[#C9A227] tabular-nums">
                {property.priceLabel}
              </p>
            </div>
          </div>

          {/* Specs Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pb-8 border-b border-white/10">
            <div>
              <p className="text-xs text-[#A9A49A] mb-1.5">Bedrooms</p>
              <p className="inline-flex items-center gap-2 text-base font-semibold text-[#F5F3EE] tabular-nums">
                <BedDouble className="w-4 h-4 text-[#C9A227]" />
                {property.bedrooms} En-suite
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A9A49A] mb-1.5">Bathrooms</p>
              <p className="inline-flex items-center gap-2 text-base font-semibold text-[#F5F3EE] tabular-nums">
                <Bath className="w-4 h-4 text-[#C9A227]" />
                {property.bathrooms} Bathrooms
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A9A49A] mb-1.5">Built Area</p>
              <p className="inline-flex items-center gap-2 text-base font-semibold text-[#F5F3EE] tabular-nums">
                <Maximize2 className="w-4 h-4 text-[#C9A227]" />
                {property.sizeSqFt}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#A9A49A] mb-1.5">
                {property.landSize ? 'Land Size' : 'Property Type'}
              </p>
              <p className="text-base font-semibold text-[#F5F3EE] tabular-nums">
                {property.landSize ?? property.type}
              </p>
            </div>
          </div>

          {/* Full Description */}
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#F5F3EE] mb-3">
              Residence Overview
            </h3>
            <p className="text-[15px] text-[#CFCAC0] leading-relaxed max-w-3xl">
              {property.fullDescription}
            </p>
          </div>

          {/* Features & Amenities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#F5F3EE] mb-4">
                Key Features
              </h3>
              <ul className="space-y-3">
                {property.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-sm text-[#CFCAC0]"
                  >
                    <Check className="w-4 h-4 text-[#C9A227] mt-0.5 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-2xl font-semibold text-[#F5F3EE] mb-4">
                Estate Amenities
              </h3>
              <ul className="space-y-3">
                {property.amenities.map((amenity) => (
                  <li
                    key={amenity}
                    className="flex items-start gap-3 text-sm text-[#CFCAC0]"
                  >
                    <Check className="w-4 h-4 text-[#C9A227] mt-0.5 shrink-0" />
                    <span>{amenity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Conversion Action Row */}
          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="text-sm text-[#A9A49A] space-y-1">
              <p className="text-[#F5F3EE] font-medium tabular-nums">
                {CONTACT.secondaryPhoneDisplay}
                <span aria-hidden="true" className="mx-2 text-white/30">
                  ·
                </span>
                <span className="text-[#C9A227]">{CONTACT.contactPerson}:</span>{' '}
                {CONTACT.phoneDisplay}
              </p>
              <p className="text-xs">{CONTACT.hours}</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onScheduleViewing(property)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#F5F3EE] border border-white/20 hover:border-[#C9A227] hover:text-[#DFB83A] rounded-full transition-colors whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                Schedule Viewing
              </button>
              <a
                href={getWhatsAppUrl(enquiryMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 pl-2.5 pr-6 py-2.5 text-sm font-semibold text-white bg-[#25D366] hover:bg-[#22BF5B] rounded-full transition-colors whitespace-nowrap"
              >
                <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                </span>
                Enquire on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
