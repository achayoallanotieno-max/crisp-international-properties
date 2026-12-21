import { useState, useMemo, useEffect, FormEvent } from 'react';
import {
  Search,
  RotateCcw,
  ShieldCheck,
  Users,
  Scale,
  BadgeDollarSign,
  ArrowDown,
  Quote,
} from 'lucide-react';
import {
  CONTACT,
  HERO_IMAGE,
  LOCATIONS,
  PRICE_RANGES,
  PROPERTIES,
  PROPERTY_TYPES,
  SERVICES,
  STATS,
  TESTIMONIALS,
  WHY_CHOOSE_US,
  PriceRangeKey,
  Property,
  PropertyLocation,
  PropertyType,
  getWhatsAppUrl,
} from './data/properties';
import { Header } from './components/Header';
import { BrandLogo } from './components/BrandLogo';
import { PropertyCard } from './components/PropertyCard';
import { PropertyModal } from './components/PropertyModal';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { PropertyImage } from './components/PropertyImage';
import { WhatsAppIcon } from './components/WhatsAppIcon';
import { SocialHubPage } from './components/SocialHubPage';
import { VideoShowcasePage } from './components/VideoShowcasePage';
import { DriveVaultPage } from './components/DriveVaultPage';

const WHY_ICONS = [ShieldCheck, Users, Scale, BadgeDollarSign];

function matchesPriceRange(price: number, range: PriceRangeKey): boolean {
  switch (range) {
    case 'under-40':
      return price < 40_000_000;
    case '40-100':
      return price >= 40_000_000 && price <= 100_000_000;
    case '100-200':
      return price > 100_000_000 && price <= 200_000_000;
    case 'over-200':
      return price > 200_000_000;
    default:
      return true;
  }
}

export default function App() {
  // Draft inputs inside Hero Search Bar
  const [searchLocation, setSearchLocation] = useState<'all' | PropertyLocation>('all');
  const [searchType, setSearchType] = useState<'all' | PropertyType>('all');
  const [searchPrice, setSearchPrice] = useState<PriceRangeKey>('all');

  // Applied filters controlling Featured Properties grid
  const [appliedLocation, setAppliedLocation] = useState<'all' | PropertyLocation>('all');
  const [appliedType, setAppliedType] = useState<'all' | PropertyType>('all');
  const [appliedPrice, setAppliedPrice] = useState<PriceRangeKey>('all');

  // Active modal property & pre-filled contact viewing subject
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [viewingSubject, setViewingSubject] = useState<string>('');

  // Dedicated page views synced to URL hash (#social / #links / #video / #drive)
  const [activeView, setActiveView] = useState<'home' | 'social' | 'video' | 'drive'>(() => {
    const hash = window.location.hash.toLowerCase();
    if (hash === '#social' || hash === '#links') return 'social';
    if (hash === '#video' || hash === '#promo') return 'video';
    if (hash === '#drive' || hash === '#vault') return 'drive';
    return 'home';
  });

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#social' || hash === '#links') setActiveView('social');
      else if (hash === '#video' || hash === '#promo') setActiveView('video');
      else if (hash === '#drive' || hash === '#vault') setActiveView('drive');
      else setActiveView('home');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openSocialHub = () => {
    window.location.hash = 'social';
    setActiveView('social');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openVideo = () => {
    window.location.hash = 'video';
    setActiveView('video');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openDrive = () => {
    window.location.hash = 'drive';
    setActiveView('drive');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const closeOverlayView = (targetSection?: string) => {
    setActiveView('home');
    if (window.location.hash) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
    if (targetSection) {
      window.setTimeout(() => {
        const el = document.getElementById(targetSection);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const filteredProperties = useMemo(() => {
    return PROPERTIES.filter((property) => {
      if (appliedLocation !== 'all' && property.location !== appliedLocation) {
        return false;
      }
      if (appliedType !== 'all' && property.type !== appliedType) {
        return false;
      }
      if (!matchesPriceRange(property.price, appliedPrice)) {
        return false;
      }
      return true;
    });
  }, [appliedLocation, appliedType, appliedPrice]);

  const hasActiveFilters =
    appliedLocation !== 'all' || appliedType !== 'all' || appliedPrice !== 'all';

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleHeroSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedLocation(searchLocation);
    setAppliedType(searchType);
    setAppliedPrice(searchPrice);
    scrollToSection('properties');
  };

  const handleResetFilters = () => {
    setSearchLocation('all');
    setSearchType('all');
    setSearchPrice('all');
    setAppliedLocation('all');
    setAppliedType('all');
    setAppliedPrice('all');
  };

  const handleQuickLocationFilter = (location: PropertyLocation) => {
    setSearchLocation(location);
    setSearchType('all');
    setSearchPrice('all');
    setAppliedLocation(location);
    setAppliedType('all');
    setAppliedPrice('all');
    scrollToSection('properties');
  };

  const handleScheduleViewing = (property: Property) => {
    setSelectedProperty(null);
    setViewingSubject(`${property.title} (${property.location})`);
    setTimeout(() => {
      scrollToSection('contact');
    }, 60);
  };

  if (activeView === 'social') {
    return (
      <SocialHubPage
        onOpenFullWebsite={() => closeOverlayView()}
        onBrowseProperties={() => closeOverlayView('properties')}
        onOpenVideo={openVideo}
      />
    );
  }

  if (activeView === 'video') {
    return (
      <VideoShowcasePage
        onBackHome={() => closeOverlayView()}
        onOpenSocialHub={openSocialHub}
        onOpenDrive={openDrive}
      />
    );
  }

  if (activeView === 'drive') {
    return (
      <DriveVaultPage
        onBackHome={() => closeOverlayView()}
        onOpenVideo={openVideo}
      />
    );
  }

  return (
    <div id="top" className="min-h-screen bg-[#080808] text-[#F5F3EE]">
      <Header
        onOpenSocialHub={openSocialHub}
        onOpenVideo={openVideo}
        onOpenDrive={openDrive}
      />

      <main>
        {/* 1. HERO SECTION */}
        <section className="relative min-h-[100svh] flex flex-col justify-end lg:justify-center pt-28 pb-16 lg:pt-24 lg:pb-16 overflow-hidden">
          {/* Background Image */}
          <div className="absolute inset-0">
            <PropertyImage
              src={HERO_IMAGE}
              alt="Luxury modern villa in Nairobi with infinity pool at twilight"
              loading="eager"
              className="object-center"
            />
            {/* Measured Contrast Scrim */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#080808] via-black/55 to-black/60"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent"
            />
          </div>

          <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8">
            <div className="max-w-3xl">
              <p className="text-xs sm:text-[13px] font-medium tracking-[0.26em] uppercase text-[#C9A227] mb-5">
                {CONTACT.tagline} · {CONTACT.location}
              </p>
              <h1 className="font-display font-semibold text-[#F5F3EE] leading-[1.06] tracking-tight text-[clamp(2.65rem,5.2vw,4.5rem)]">
                Find Your Dream Home in Kenya
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#DDD8CE] leading-relaxed max-w-xl">
                Curated villas, penthouses, diplomatic estates, and investment
                properties across Nairobi’s most prestigious neighborhoods.
              </p>
            </div>

            {/* Hero Property Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              aria-label="Search luxury properties"
              className="mt-10 bg-[#0D0D0C]/92 backdrop-blur-md border border-[#C9A227]/35 p-4 sm:p-5 shadow-2xl shadow-black/50"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
                <div className="lg:col-span-3">
                  <label
                    htmlFor="search-location"
                    className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#C9A227] mb-2"
                  >
                    Location
                  </label>
                  <select
                    id="search-location"
                    value={searchLocation}
                    onChange={(e) =>
                      setSearchLocation(e.target.value as 'all' | PropertyLocation)
                    }
                    className="w-full h-12 px-3.5 text-sm bg-[#151513] text-[#F5F3EE] border border-white/15 focus:border-[#C9A227] focus:outline-none rounded-sm transition-colors"
                  >
                    <option value="all">All Nairobi Areas</option>
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-3">
                  <label
                    htmlFor="search-type"
                    className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#C9A227] mb-2"
                  >
                    Property Type
                  </label>
                  <select
                    id="search-type"
                    value={searchType}
                    onChange={(e) =>
                      setSearchType(e.target.value as 'all' | PropertyType)
                    }
                    className="w-full h-12 px-3.5 text-sm bg-[#151513] text-[#F5F3EE] border border-white/15 focus:border-[#C9A227] focus:outline-none rounded-sm transition-colors"
                  >
                    <option value="all">All Property Types</option>
                    {PROPERTY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-4">
                  <label
                    htmlFor="search-price"
                    className="block text-[11px] font-medium tracking-[0.14em] uppercase text-[#C9A227] mb-2"
                  >
                    Price Range (KSh)
                  </label>
                  <select
                    id="search-price"
                    value={searchPrice}
                    onChange={(e) => setSearchPrice(e.target.value as PriceRangeKey)}
                    className="w-full h-12 px-3.5 text-sm bg-[#151513] text-[#F5F3EE] border border-white/15 focus:border-[#C9A227] focus:outline-none rounded-sm transition-colors"
                  >
                    {PRICE_RANGES.map((range) => (
                      <option key={range.value} value={range.value}>
                        {range.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <button
                    type="submit"
                    className="w-full h-12 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold tracking-wide text-[#080808] bg-[#C9A227] hover:bg-[#DFB83A] rounded-sm transition-colors whitespace-nowrap"
                  >
                    <Search className="w-4 h-4 shrink-0" />
                    Search
                  </button>
                </div>
              </div>
            </form>

            {/* Quiet Hero Bottom Hint */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#CFCAC0]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="tabular-nums">
                  {CONTACT.secondaryPhoneDisplay} · {CONTACT.contactPerson}:{' '}
                  {CONTACT.phoneDisplay}
                </span>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span>{CONTACT.hours}</span>
              </div>
              <button
                type="button"
                onClick={() => scrollToSection('properties')}
                className="inline-flex items-center gap-1.5 text-[#C9A227] hover:text-[#DFB83A] font-medium transition-colors"
              >
                Explore 9 Featured Residences
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* 2. FEATURED PROPERTIES */}
        <section
          id="properties"
          className="py-20 sm:py-28 bg-[#080808] border-t border-white/8"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C9A227] mb-3">
                  Curated Portfolio
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F3EE] leading-[1.1]">
                  Featured Properties
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-[#A9A49A]">
                <span className="tabular-nums">
                  Showing{' '}
                  <strong className="text-[#F5F3EE] font-semibold">
                    {filteredProperties.length}
                  </strong>{' '}
                  of {PROPERTIES.length} residences
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#C9A227] border border-[#C9A227]/40 hover:bg-[#C9A227] hover:text-[#080808] rounded-sm transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Filters
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Suburb Quick Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter properties by Nairobi suburb"
              className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 border-b border-white/10"
            >
              <button
                type="button"
                role="tab"
                aria-selected={appliedLocation === 'all'}
                onClick={() => {
                  setAppliedLocation('all');
                  setSearchLocation('all');
                }}
                className={`px-4 py-2 text-xs font-semibold tracking-wide rounded-sm whitespace-nowrap shrink-0 transition-colors ${
                  appliedLocation === 'all'
                    ? 'bg-[#C9A227] text-[#080808]'
                    : 'text-[#CFCAC0] hover:text-[#F5F3EE] hover:bg-white/5'
                }`}
              >
                All Areas
              </button>
              {LOCATIONS.map((location) => {
                const isActive = appliedLocation === location;
                return (
                  <button
                    key={location}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setAppliedLocation(location);
                      setSearchLocation(location);
                    }}
                    className={`px-4 py-2 text-xs font-semibold tracking-wide rounded-sm whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'bg-[#C9A227] text-[#080808]'
                        : 'text-[#CFCAC0] hover:text-[#F5F3EE] hover:bg-white/5'
                    }`}
                  >
                    {location}
                  </button>
                );
              })}
            </div>

            {/* 3x3 Property Grid or Empty State */}
            {filteredProperties.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onViewDetails={(prop) => setSelectedProperty(prop)}
                  />
                ))}
              </div>
            ) : (
              <div className="py-16 px-6 text-center bg-[#111110] border border-white/10">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F3EE]">
                  No Matching Listings Found
                </h3>
                <p className="mt-3 text-sm text-[#A9A49A] max-w-md mx-auto leading-relaxed">
                  We have exclusive off-market residences across Nairobi that may
                  match your brief. Reset your filters or message our team directly
                  on WhatsApp.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-6 py-3 text-xs font-semibold tracking-wide text-[#F5F3EE] border border-white/25 hover:border-[#C9A227] rounded-sm transition-colors whitespace-nowrap"
                  >
                    View All 9 Properties
                  </button>
                  <a
                    href={getWhatsAppUrl(
                      `Hello Crisp International Properties, I am looking for a ${
                        appliedType === 'all' ? 'property' : appliedType
                      } in ${
                        appliedLocation === 'all' ? 'Nairobi' : appliedLocation
                      }. Do you have off-market options available?`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 pl-2 pr-6 py-2 text-xs font-semibold tracking-wide text-white bg-[#25D366] hover:bg-[#22BF5B] rounded-full transition-colors whitespace-nowrap"
                  >
                    <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                      <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    </span>
                    Ask About Off-Market Homes
                  </a>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 3. ABOUT US */}
        <section
          id="about"
          className="py-20 sm:py-28 bg-[#0C0C0B] border-t border-white/8"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
              {/* Architectural Visual Column */}
              <div className="lg:col-span-6 relative min-h-[360px] lg:min-h-full overflow-hidden border border-white/10">
                <PropertyImage
                  src="/src/assets/images/prop_muthaiga_residence_1797887138071.jpg"
                  alt="Muthaiga diplomatic estate veranda and pool at sunset"
                  className="lg:h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20"
                />
                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                  <div>
                    <p className="text-xs tracking-[0.2em] uppercase text-[#C9A227]">
                      Nairobi, Kenya
                    </p>
                    <p className="font-display text-2xl text-[#F5F3EE] mt-1">
                      Established Excellence in Prime Real Estate
                    </p>
                  </div>
                </div>
              </div>

              {/* Brand Story Column */}
              <div className="lg:col-span-6 flex flex-col justify-center space-y-7">
                <div>
                  <BrandLogo size="lg" showTagline />
                </div>

                <div>
                  <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C9A227] mb-3">
                    About Our Firm
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F3EE] leading-[1.1]">
                    Trusted Advisors Across Kenya’s Finest Addresses
                  </h2>
                </div>

                <div className="space-y-4 text-[15px] text-[#CFCAC0] leading-relaxed">
                  <p>
                    Crisp International Properties is a well-established luxury
                    real estate brokerage headquartered in Nairobi, dedicated to
                    guiding local homeowners, diplomats, corporate executives, and
                    diaspora investors into enduring property wealth.
                  </p>
                  <p>
                    Every residence we represent undergoes rigorous title
                    verification and market valuation. From secluded stone estates
                    in Karen and Muthaiga to contemporary penthouses in Westlands
                    and high-yield apartments in Kilimani, we unite local insight
                    with international standards of discretion and service.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <a
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 pl-2 pr-6 py-2 text-sm font-semibold text-white bg-[#25D366] hover:bg-[#22BF5B] rounded-full transition-colors whitespace-nowrap"
                  >
                    <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                      <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    </span>
                    Speak With an Advisor
                  </a>
                  <a
                    href="#services"
                    className="px-5 py-3 text-sm font-medium text-[#F5F3EE] border border-white/20 hover:border-[#C9A227] rounded-sm transition-colors whitespace-nowrap"
                  >
                    Explore Our Services
                  </a>
                </div>
              </div>
            </div>

            {/* 4-Column Full-Width Stats Row */}
            <div className="mt-16 pt-12 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
              {STATS.map((stat) => (
                <div key={stat.label} className="space-y-1.5">
                  <p className="font-display text-4xl sm:text-5xl font-semibold text-[#C9A227] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-sm text-[#CFCAC0] tracking-wide">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. SERVICES */}
        <section
          id="services"
          className="py-20 sm:py-28 bg-[#080808] border-t border-white/8"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C9A227] mb-3">
                Comprehensive Capabilities
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F3EE] leading-[1.1]">
                Real Estate Services Tailored to Your Goals
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-white/10">
              {SERVICES.map((service) => (
                <div
                  key={service.number}
                  className="p-8 sm:p-9 border-r border-b border-white/10 hover:bg-[#111110] transition-colors duration-200 flex flex-col justify-between"
                >
                  <div>
                    <p className="font-sans text-xs font-semibold text-[#C9A227] tracking-[0.18em] tabular-nums mb-6">
                      {service.number}.
                    </p>
                    <h3 className="font-display text-2xl sm:text-[28px] font-semibold text-[#F5F3EE] leading-tight">
                      {service.title}
                    </h3>
                    <p className="mt-4 text-sm text-[#A9A49A] leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. WHY CHOOSE US */}
        <section
          id="why-us"
          className="py-20 sm:py-24 bg-[#0C0C0B] border-t border-white/8"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div className="max-w-xl">
                <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C9A227] mb-3">
                  The Crisp Standard
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F3EE] leading-[1.1]">
                  Why Discerning Clients Choose Us
                </h2>
              </div>
              <p className="text-sm text-[#A9A49A] max-w-sm leading-relaxed">
                Every transaction is backed by verified documentation, seasoned
                negotiators, and transparent legal guidance.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {WHY_CHOOSE_US.map((item, idx) => {
                const Icon = WHY_ICONS[idx];
                return (
                  <div
                    key={item.title}
                    className="pt-7 border-t border-[#C9A227]/35 space-y-4"
                  >
                    <Icon className="w-6 h-6 text-[#C9A227] stroke-[1.5]" />
                    <h3 className="font-display text-2xl font-semibold text-[#F5F3EE]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#A9A49A] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. TESTIMONIALS */}
        <section
          id="testimonials"
          className="py-20 sm:py-28 bg-[#080808] border-t border-white/8"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C9A227] mb-3">
                Client Perspectives
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F3EE] leading-[1.1]">
                Voices of Satisfied Homeowners & Investors
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
              {TESTIMONIALS.map((testimonial) => (
                <figure
                  key={testimonial.id}
                  className="flex flex-col justify-between p-8 bg-[#111110] border border-white/10"
                >
                  <div>
                    <Quote
                      className="w-7 h-7 text-[#C9A227]/65 mb-6 stroke-[1.4]"
                      aria-hidden="true"
                    />
                    <blockquote className="text-[15px] text-[#E4E0D8] leading-relaxed">
                      “{testimonial.quote}”
                    </blockquote>
                  </div>

                  <figcaption className="mt-8 pt-6 border-t border-white/8">
                    <p className="font-display text-xl font-semibold text-[#F5F3EE]">
                      {testimonial.name}
                    </p>
                    <p className="text-xs text-[#C9A227] mt-1">
                      {testimonial.role}
                      <span aria-hidden="true" className="text-white/30 mx-2">
                        ·
                      </span>
                      <span className="text-[#A9A49A]">
                        {testimonial.location}
                      </span>
                    </p>
                    <p className="text-xs text-[#8E8980] mt-2">
                      {testimonial.transaction}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* 7. PRIVATE ADVISORY & CONTACT */}
        <ContactSection prefilledSubject={viewingSubject} />
      </main>

      <Footer
        onSelectLocation={handleQuickLocationFilter}
        onOpenSocialHub={openSocialHub}
        onOpenVideo={openVideo}
        onOpenDrive={openDrive}
      />

      {/* Property Details Modal */}
      <PropertyModal
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
        onScheduleViewing={handleScheduleViewing}
      />

      {/* Persistent Bottom-Right Floating WhatsApp Button */}
      <FloatingWhatsApp />
    </div>
  );
}
