import { useState, useEffect } from 'react';
import {
  Phone,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Share2,
  Check,
  Play,
} from 'lucide-react';
import {
  CONTACT,
  SOCIAL_HUB_SLIDES,
  SOCIAL_LINKS,
  getWhatsAppUrl,
} from '../data/properties';
import { BrandLogo } from './BrandLogo';
import { PropertyImage } from './PropertyImage';
import { WhatsAppIcon } from './WhatsAppIcon';
import { YouTubeIcon, InstagramIcon, TikTokIcon } from './SocialIcons';

interface SocialHubPageProps {
  onOpenFullWebsite: () => void;
  onBrowseProperties: () => void;
  onOpenVideo: () => void;
}

const ACTION_BUTTONS = [
  {
    id: 'buy',
    label: 'Buy Property',
    primary: true,
    action: 'browse' as const,
  },
  {
    id: 'off-plan',
    label: 'Off-Plan',
    primary: false,
    href: getWhatsAppUrl(
      'Hello Crisp International Properties, I would like to see your latest off-plan developments in Nairobi.'
    ),
  },
  {
    id: 'rent',
    label: 'Rent Property',
    primary: false,
    href: getWhatsAppUrl(
      'Hello Crisp International Properties, I am looking for a luxury property to rent in Nairobi.'
    ),
  },
  {
    id: 'airbnb',
    label: 'Book Airbnb',
    primary: false,
    href: getWhatsAppUrl(
      'Hello Crisp International Properties, I would like to book a furnished luxury Airbnb stay in Nairobi.'
    ),
  },
  {
    id: 'land',
    label: 'Buy Land',
    primary: false,
    href: getWhatsAppUrl(
      'Hello Crisp International Properties, I am interested in buying prime verified land in Kenya.'
    ),
  },
];

export function SocialHubPage({
  onOpenFullWebsite,
  onBrowseProperties,
  onOpenVideo,
}: SocialHubPageProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SOCIAL_HUB_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = SOCIAL_HUB_SLIDES[slideIndex];

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#social`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative min-h-[100svh] w-full overflow-hidden bg-[#080808] text-[#F5F3EE] flex flex-col">
      {/* Full-Bleed Rotating Luxury Property Background */}
      <div className="fixed inset-0 z-0">
        {SOCIAL_HUB_SLIDES.map((slide, idx) => (
          <div
            key={slide.src}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              idx === slideIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <PropertyImage
              src={slide.src}
              alt={slide.label}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className="object-center"
            />
          </div>
        ))}
        {/* Deep Editorial Scrim for Razor-Sharp Legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/58 to-black/82"
        />
      </div>

      {/* Top Bar */}
      <header className="relative z-20 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-5 pb-3 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onOpenFullWebsite}
          aria-label="Go to Crisp International Properties full website"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] rounded-sm"
        >
          <BrandLogo size="sm" />
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenVideo}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#080808] bg-[#E5BD2C] hover:bg-[#F0CA3F] rounded-full transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Promo Video</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Copy social hub link"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#F5F3EE] bg-black/45 hover:bg-black/70 border border-white/25 rounded-full backdrop-blur-sm transition-colors whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#C9A227]" />
                <span className="hidden sm:inline">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Copy Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenFullWebsite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#F5F3EE] bg-black/45 hover:bg-[#C9A227] hover:text-[#080808] border border-white/25 hover:border-[#C9A227] rounded-full backdrop-blur-sm transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Full Website</span>
          </button>
        </div>
      </header>

      {/* Main Centered Bio Stack */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 sm:px-16 py-8 sm:py-12 text-center">
        {/* Left Carousel Arrow */}
        <button
          type="button"
          onClick={() =>
            setSlideIndex(
              (prev) =>
                (prev - 1 + SOCIAL_HUB_SLIDES.length) % SOCIAL_HUB_SLIDES.length
            )
          }
          aria-label="Previous background property photo"
          className="hidden sm:flex fixed left-4 lg:left-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 items-center justify-center rounded-full bg-black/35 hover:bg-black/65 text-white/85 hover:text-[#C9A227] border border-white/15 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Right Carousel Arrow (offset inside social rail on desktop) */}
        <button
          type="button"
          onClick={() =>
            setSlideIndex((prev) => (prev + 1) % SOCIAL_HUB_SLIDES.length)
          }
          aria-label="Next background property photo"
          className="hidden sm:flex fixed right-20 lg:right-24 top-1/2 -translate-y-1/2 z-20 w-10 h-10 items-center justify-center rounded-full bg-black/35 hover:bg-black/65 text-white/85 hover:text-[#C9A227] border border-white/15 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Centered Headline Block */}
        <div className="max-w-xl mx-auto pr-10 sm:pr-0">
          <h1 className="font-sans font-bold tracking-tight text-[clamp(2.2rem,5.5vw,3.6rem)] leading-[1.08] drop-shadow-md">
            <span className="block text-white">Real Estate in</span>
            <span className="block text-[#E5BD2C]">Nairobi, Kenya</span>
          </h1>

          <p className="mt-5 text-[15px] sm:text-lg text-[#F3F1EC] leading-relaxed font-normal max-w-md mx-auto drop-shadow">
            Find apartments, houses, land and offices to buy or rent, off-plan
            developments and furnished Airbnb stays.
          </p>

          {/* Stacked Quick-Action Buttons */}
          <div className="mt-8 sm:mt-10 flex flex-col items-center gap-3.5 w-full max-w-[260px] mx-auto">
            {ACTION_BUTTONS.map((btn) =>
              btn.action === 'browse' ? (
                <button
                  key={btn.id}
                  type="button"
                  onClick={onBrowseProperties}
                  className="w-full py-3.5 px-7 rounded-full text-[15px] font-semibold tracking-wide bg-[#E5BD2C] hover:bg-[#F0CA3F] text-[#080808] shadow-lg shadow-black/35 transition-transform duration-150 hover:scale-[1.02] active:scale-[0.99] whitespace-nowrap"
                >
                  {btn.label}
                </button>
              ) : (
                <a
                  key={btn.id}
                  href={btn.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-7 rounded-full text-[15px] font-semibold tracking-wide text-white bg-black/30 hover:bg-black/60 border-[1.5px] border-white/80 hover:border-[#E5BD2C] hover:text-[#E5BD2C] backdrop-blur-sm transition-all duration-150 hover:scale-[1.02] active:scale-[0.99] whitespace-nowrap"
                >
                  {btn.label}
                </a>
              )
            )}
          </div>
        </div>
      </main>

      {/* Right-Edge Vertical Social Media Handle Rail */}
      <aside
        aria-label="Social media channels"
        className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-3 sm:gap-3.5"
      >
        {/* WhatsApp */}
        <a
          href={SOCIAL_LINKS.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ${CONTACT.phoneDisplay}`}
          title={`WhatsApp · ${CONTACT.phoneDisplay}`}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#25D366] hover:bg-[#2BE170] text-white flex items-center justify-center shadow-lg shadow-black/45 transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <WhatsAppIcon className="w-6 h-6" />
        </a>

        {/* YouTube */}
        <a
          href={SOCIAL_LINKS.youtube}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Crisp International Properties on YouTube"
          title="YouTube"
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#FF0000] hover:bg-[#FF1F1F] text-white flex items-center justify-center shadow-lg shadow-black/45 transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <YouTubeIcon className="w-5 h-5" />
        </a>

        {/* Instagram */}
        <a
          href={SOCIAL_LINKS.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Crisp International Properties on Instagram"
          title="Instagram"
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:brightness-110 text-white flex items-center justify-center shadow-lg shadow-black/45 transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <InstagramIcon className="w-5 h-5" />
        </a>

        {/* TikTok */}
        <a
          href={SOCIAL_LINKS.tiktok}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Crisp International Properties on TikTok"
          title="TikTok"
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0A0A0A] hover:bg-[#1A1A1A] text-white border border-white/25 flex items-center justify-center shadow-lg shadow-black/45 transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <TikTokIcon className="w-5 h-5" />
        </a>

        {/* Direct Phone Call */}
        <a
          href={SOCIAL_LINKS.phone}
          aria-label={`Call ${CONTACT.phoneDisplay}`}
          title={`Call · ${CONTACT.phoneDisplay}`}
          className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0EA5B7] hover:bg-[#12BCD0] text-white flex items-center justify-center shadow-lg shadow-black/45 transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Phone className="w-5 h-5" />
        </a>
      </aside>

      {/* Bottom Subtle Caption & Contact Footer */}
      <footer className="relative z-20 px-5 sm:px-8 pb-5 pt-3 flex flex-col items-center gap-2 text-center">
        {/* Slide indicator dots */}
        <div
          className="flex items-center gap-2 mb-1"
          role="tablist"
          aria-label="Background property slides"
        >
          {SOCIAL_HUB_SLIDES.map((slide, idx) => (
            <button
              key={slide.src}
              type="button"
              role="tab"
              aria-selected={idx === slideIndex}
              aria-label={`Show ${slide.label}`}
              onClick={() => setSlideIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                idx === slideIndex
                  ? 'w-6 bg-[#E5BD2C]'
                  : 'w-1.5 bg-white/40 hover:bg-white/75'
              }`}
            />
          ))}
        </div>

        <p className="text-xs text-[#E5E2DB]/90 tabular-nums">
          {CONTACT.secondaryPhoneDisplay}
          <span aria-hidden="true" className="mx-2 text-white/40">
            ·
          </span>
          {CONTACT.contactPerson}: {CONTACT.phoneDisplay}
          <span aria-hidden="true" className="mx-2 text-white/40 hidden sm:inline">
            ·
          </span>
          <span className="hidden sm:inline">{CONTACT.location}</span>
        </p>
      </footer>
    </div>
  );
}
