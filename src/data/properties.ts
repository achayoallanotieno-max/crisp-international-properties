export const CONTACT = {
  companyName: 'CRISP INTERNATIONAL PROPERTIES',
  tagline: 'YOUR PARTNER IN LUXURY LIVING',
  secondaryPhoneDisplay: '+254 700 047 047',
  secondaryPhoneHref: 'tel:+254700047047',
  contactPerson: 'Mohamed Alkindy',
  phoneDisplay: '+254 723 593 868',
  phoneHref: 'tel:+254723593868',
  whatsappNumber: '254723593868',
  location: 'Nairobi, Kenya',
  hours: 'Monday - Friday: 8:00 AM - 5:00 PM',
  email: 'info@crispinternational.co.ke',
};

export function getWhatsAppUrl(message?: string): string {
  const defaultMsg =
    'Hello Crisp International Properties, I would like to enquire about your luxury properties in Nairobi.';
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
    message ?? defaultMsg
  )}`;
}

export const HERO_IMAGE = '/src/assets/images/hero_nairobi_villa_1797887134320.jpg';

/**
 * Update the YouTube, Instagram, and TikTok URLs below with your exact
 * official social media profile links.
 */
export const SOCIAL_LINKS = {
  whatsapp: getWhatsAppUrl(),
  phone: CONTACT.phoneHref,
  youtube: 'https://www.youtube.com/@crispinternationalproperties',
  instagram: 'https://www.instagram.com/crispinternationalproperties',
  tiktok: 'https://vm.tiktok.com/ZS9agrFXYW9LE-qVVRS/',
};

export const SOCIAL_HUB_SLIDES = [
  {
    src: '/src/assets/images/prop_westlands_penthouse_1797887136244.jpg',
    label: 'Westlands Skyline Penthouse',
  },
  {
    src: '/src/assets/images/hero_nairobi_villa_1797887134320.jpg',
    label: 'Karen Twilight Villa',
  },
  {
    src: '/src/assets/images/prop_karen_estate_1797887136410.jpg',
    label: 'Acacia Ridge Estate',
  },
  {
    src: '/src/assets/images/prop_muthaiga_residence_1797887138071.jpg',
    label: 'Muthaiga Diplomatic Residence',
  },
  {
    src: '/src/assets/images/prop_runda_mansion_1797887136252.jpg',
    label: 'Runda Palms Mansion',
  },
];

export type PropertyLocation =
  | 'Westlands'
  | 'Karen'
  | 'Kilimani'
  | 'Runda'
  | 'Kileleshwa'
  | 'Muthaiga'
  | 'Lavington'
  | 'Nyari'
  | 'Ruaka';

export type PropertyType = 'Villa' | 'Penthouse' | 'Mansion' | 'Apartment' | 'Townhouse';

export type PriceRangeKey = 'all' | 'under-40' | '40-100' | '100-200' | 'over-200';

export interface PropertyGalleryItem {
  src: string;
  caption: string;
  objectPosition?: string;
}

export interface Property {
  id: string;
  title: string;
  location: PropertyLocation;
  neighborhoodNote: string;
  type: PropertyType;
  price: number;
  priceLabel: string;
  bedrooms: number;
  bathrooms: number;
  sizeSqFt: string;
  landSize?: string;
  status: 'For Sale' | 'Exclusive Listing' | 'Ready to Move In';
  image: string;
  imagePosition?: string;
  imageScale?: string;
  gallery: PropertyGalleryItem[];
  shortDescription: string;
  fullDescription: string;
  features: string[];
  amenities: string[];
}

export const LOCATIONS: PropertyLocation[] = [
  'Westlands',
  'Karen',
  'Kilimani',
  'Runda',
  'Kileleshwa',
  'Muthaiga',
  'Lavington',
  'Nyari',
  'Ruaka',
];

export const PROPERTY_TYPES: PropertyType[] = [
  'Villa',
  'Penthouse',
  'Mansion',
  'Apartment',
  'Townhouse',
];

export const PRICE_RANGES: { value: PriceRangeKey; label: string }[] = [
  { value: 'all', label: 'Any Price Range' },
  { value: 'under-40', label: 'Under KSh 40M' },
  { value: '40-100', label: 'KSh 40M – 100M' },
  { value: '100-200', label: 'KSh 100M – 200M' },
  { value: 'over-200', label: 'Over KSh 200M' },
];

const IMG_HERO = '/src/assets/images/hero_nairobi_villa_1797887134320.jpg';
const IMG_WESTLANDS = '/src/assets/images/prop_westlands_penthouse_1797887136244.jpg';
const IMG_KAREN = '/src/assets/images/prop_karen_estate_1797887136410.jpg';
const IMG_KILIMANI = '/src/assets/images/prop_kilimani_apartment_1797887138779.jpg';
const IMG_RUNDA = '/src/assets/images/prop_runda_mansion_1797887136252.jpg';
const IMG_MUTHAIGA = '/src/assets/images/prop_muthaiga_residence_1797887138071.jpg';

export const PROPERTIES: Property[] = [
  {
    id: 'westlands-skyglass-penthouse',
    title: 'Skyglass Skyline Penthouse',
    location: 'Westlands',
    neighborhoodNote: 'General Mathenge Corridor',
    type: 'Penthouse',
    price: 85000000,
    priceLabel: 'KSh 85,000,000',
    bedrooms: 4,
    bathrooms: 5,
    sizeSqFt: '4,800 sq ft',
    status: 'Exclusive Listing',
    image: IMG_WESTLANDS,
    gallery: [
      { src: IMG_WESTLANDS, caption: 'Panoramic Skyline Lounge' },
      { src: IMG_KILIMANI, caption: 'Open-Plan Dining & Kitchen' },
      { src: IMG_HERO, caption: 'Evening Architectural Illumination' },
    ],
    shortDescription:
      'Top-floor residence with floor-to-ceiling glazing overlooking the Westlands skyline, private elevator lobby, and bespoke walnut finishes.',
    fullDescription:
      'Occupying the upper crown of a private boutique tower in Westlands, the Skyglass Skyline Penthouse delivers uninterrupted dusk views across Nairobi. Every interior surface has been curated with honed travertine stone, fluted walnut wall paneling, and brushed brass lighting. A wrap-around entertaining terrace flows effortlessly from the main salon and designer kitchen, while all four bedroom suites feature walk-in dressing galleries and spa-grade stone bathrooms.',
    features: [
      'Private keyed elevator lobby',
      'Floor-to-ceiling double-glazed windows',
      'Designer dry and wet kitchen with Miele appliances',
      'Custom walnut library and media lounge',
      'Staff quarters for two with separate service entry',
      'Four dedicated basement parking bays',
    ],
    amenities: [
      'Heated rooftop infinity pool',
      'Residents wellness spa & sauna',
      '24/7 biometric access & CCTV',
      'Full backup generator & borehole',
      'High-speed fiber connectivity',
      'Private concierge desk',
    ],
  },
  {
    id: 'karen-acacia-ridge-estate',
    title: 'Acacia Ridge Estate',
    location: 'Karen',
    neighborhoodNote: 'Bogani Road Enclave',
    type: 'Villa',
    price: 195000000,
    priceLabel: 'KSh 195,000,000',
    bedrooms: 6,
    bathrooms: 7,
    sizeSqFt: '9,200 sq ft',
    landSize: '1.2 Acres',
    status: 'Exclusive Listing',
    image: IMG_KAREN,
    gallery: [
      { src: IMG_KAREN, caption: 'Main Villa & Manicured Lawn' },
      { src: IMG_HERO, caption: 'Twilight Pool Reflection' },
      { src: IMG_MUTHAIGA, caption: 'Evening Veranda Entertaining' },
    ],
    shortDescription:
      'Contemporary stone-and-glass family sanctuary set on 1.2 manicured acres with mature indigenous fever trees and a heated lap pool.',
    fullDescription:
      'Tucked quietly along one of Karen’s most sought-after leafy drives, Acacia Ridge Estate balances striking modern architecture with serene country living. Built from hand-dressed local stone and structural steel glass, the residence opens completely onto a broad covered entertaining veranda overlooking a shimmering rectangular pool and rolling lawns. Ideal for diplomats and discerning families seeking privacy, space, and timeless craftsmanship.',
    features: [
      '1.2-acre mature landscaped compound',
      'Double-height central fireplace salon',
      'Six en-suite bedrooms with private garden balconies',
      'Detached two-bedroom guest cottage',
      'Wine cellar and temperature-controlled pantry',
      'Solar water heating and rainwater harvesting',
    ],
    amenities: [
      'Heated swimming pool with sun deck',
      'Outdoor dining pavilion & fire pit',
      'Perimeter electric fence & guard house',
      'Staff quarters for four',
      'Covered garage for four vehicles',
      'Private borehole water supply',
    ],
  },
  {
    id: 'kilimani-lenana-residence',
    title: 'The Lenana Residence',
    location: 'Kilimani',
    neighborhoodNote: 'Off Denis Pritt Road',
    type: 'Apartment',
    price: 32000000,
    priceLabel: 'KSh 32,000,000',
    bedrooms: 3,
    bathrooms: 4,
    sizeSqFt: '2,650 sq ft',
    status: 'Ready to Move In',
    image: IMG_KILIMANI,
    gallery: [
      { src: IMG_KILIMANI, caption: 'Sunlit Open-Plan Living & Dining' },
      { src: IMG_WESTLANDS, caption: 'Evening Lounge Atmosphere' },
      { src: IMG_RUNDA, caption: 'Architectural Exterior Finishes' },
    ],
    shortDescription:
      'Expansive three-bedroom residence with polished cream marble floors, brass-accented island kitchen, and sweeping balcony views.',
    fullDescription:
      'Designed for effortless urban elegance in the heart of Kilimani, The Lenana Residence pairs generous proportions with abundant natural light. Full-height sliding doors connect the open living and dining salon to a deep landscaped terrace ideal for morning coffee or evening hosting. Positioned minutes from top international schools, fine dining, and the CBD, it also offers strong executive rental yields.',
    features: [
      'Polished cream marble flooring throughout',
      'Brushed gold kitchen island with quartz worktops',
      'All three bedrooms en-suite plus guest cloakroom',
      'Self-contained domestic staff quarter',
      'Dedicated laundry and utility terrace',
      'Smart home lighting and intercom controls',
    ],
    amenities: [
      'Equipped modern gymnasium',
      'Residents lounge & rooftop garden',
      'Full-load standby generator',
      'Borehole & water filtration system',
      'Two covered parking slots',
      '24-hour manned security & access control',
    ],
  },
  {
    id: 'runda-palms-crescent-mansion',
    title: 'Palms Crescent Mansion',
    location: 'Runda',
    neighborhoodNote: 'Old Runda Diplomatic Zone',
    type: 'Mansion',
    price: 240000000,
    priceLabel: 'KSh 240,000,000',
    bedrooms: 6,
    bathrooms: 8,
    sizeSqFt: '10,500 sq ft',
    landSize: '0.75 Acres',
    status: 'Exclusive Listing',
    image: IMG_RUNDA,
    gallery: [
      { src: IMG_RUNDA, caption: 'Grand Arrival Court at Dusk' },
      { src: IMG_HERO, caption: 'Poolside Glass Pavilion' },
      { src: IMG_WESTLANDS, caption: 'Formal Reception Lounge' },
    ],
    shortDescription:
      'Statement contemporary mansion framed by towering palms, sweeping paved driveway, cantilevered terraces, and recessed warm soffit lighting.',
    fullDescription:
      'Positioned inside Old Runda’s premier gated enclave just minutes from the UN Gigiri diplomatic hub, Palms Crescent Mansion is an architectural showpiece crafted without compromise. Crisp plaster planes contrast against charcoal stone cladding, while warm recessed lighting outlines every cantilevered balcony after sunset. Inside, double-height glazing fills the grand foyer, formal dining hall, and entertainment wing with serene garden views.',
    features: [
      'Sweeping circular cabro arrival driveway',
      'Triple-height glass entrance atrium',
      'Primary suite with dual walk-in closets & terrace',
      'Private home cinema & executive study',
      'Commercial-grade chef’s kitchen & scullery',
      'Internal passenger elevator serving all levels',
    ],
    amenities: [
      'UN-compliant security specification',
      'Resort-style swimming pool & jacuzzi',
      'Landscaped geometric hedges & courtyard',
      'Backup generator & solar array',
      'Four-car enclosed garage & visitor bays',
      'Dedicated guard house & CCTV perimeter',
    ],
  },
  {
    id: 'kileleshwa-arboretum-suite',
    title: 'Arboretum Terrace Suite',
    location: 'Kileleshwa',
    neighborhoodNote: 'Othaya Road Sanctuary',
    type: 'Apartment',
    price: 28500000,
    priceLabel: 'KSh 28,500,000',
    bedrooms: 3,
    bathrooms: 4,
    sizeSqFt: '2,400 sq ft',
    status: 'For Sale',
    image: IMG_KILIMANI,
    imagePosition: 'object-right',
    imageScale: 'scale-115',
    gallery: [
      { src: IMG_KILIMANI, caption: 'Terrace & Living View', objectPosition: 'object-right' },
      { src: IMG_WESTLANDS, caption: 'Contemporary Interior Tone' },
      { src: IMG_KAREN, caption: 'Verdant Nairobi Surroundings' },
    ],
    shortDescription:
      'Refined corner apartment capturing green canopy vistas, generous open balconies, dark timber millwork, and quiet residential serenity.',
    fullDescription:
      'Nestled along one of Kileleshwa’s calmest tree-lined avenues near the Nairobi Arboretum, this luminous corner residence offers the privacy of a home with the ease of lock-and-leave luxury living. Thoughtfully appointed with integrated European kitchen appliances, acoustic glazing, and warm natural textures, the suite provides both serene family living and consistent capital appreciation.',
    features: [
      'Corner orientation for dual-aspect daylight',
      'Wide sheltered entertainment balcony',
      'Fitted European kitchen with breakfast bar',
      'En-suite bedrooms with built-in wardrobes',
      'Guest cloakroom and separate pantry',
      'Video intercom and smart entry lock',
    ],
    amenities: [
      'Courtyard garden & walking paths',
      'Modern residents fitness studio',
      'Heated swimming pool',
      'Borehole & backup generator',
      'Two reserved underground parking bays',
      'Child-friendly lawn & play zone',
    ],
  },
  {
    id: 'muthaiga-diplomatic-colonnade',
    title: 'The Diplomatic Colonnade',
    location: 'Muthaiga',
    neighborhoodNote: 'Muthaiga Road Heritage Address',
    type: 'Villa',
    price: 310000000,
    priceLabel: 'KSh 310,000,000',
    bedrooms: 7,
    bathrooms: 9,
    sizeSqFt: '12,800 sq ft',
    landSize: '1.5 Acres',
    status: 'Exclusive Listing',
    image: IMG_MUTHAIGA,
    gallery: [
      { src: IMG_MUTHAIGA, caption: 'Stone Colonnade & Turquoise Pool' },
      { src: IMG_KAREN, caption: 'Botanical Gardens & Lawn' },
      { src: IMG_RUNDA, caption: 'Evening Residence Elevation' },
    ],
    shortDescription:
      'Heirloom Muthaiga estate uniting hand-cut stone colonnades, expansive botanical grounds, serene pool court, and rare diplomatic prestige.',
    fullDescription:
      'Representing the pinnacle of Nairobi residential heritage, The Diplomatic Colonnade stands on 1.5 secluded acres in Old Muthaiga. An iconic stone colonnade veranda wraps the pool court, framing twilight entertaining beneath mature tropical palms and towering canopy trees. Engineered for embassies, global executives, or multi-generational estate ownership, this residence offers unmatched security, provenance, and architectural gravitas.',
    features: [
      '1.5 acres of mature botanical gardens',
      'Signature hand-dressed stone colonnade veranda',
      'Seven grand bedroom suites plus study wing',
      'Formal banquet dining room for 18 guests',
      'Separate ambassadorial guest house',
      'Full staff village for six personnel',
    ],
    amenities: [
      'Heated turquoise swimming pool & deck',
      'Mature orchard and private walking trail',
      'Diplomatic-grade perimeter security',
      'High-capacity backup generator & solar',
      'Covered parking for six vehicles',
      'Close to Muthaiga Country Club',
    ],
  },
  {
    id: 'lavington-mzima-garden-townhouse',
    title: 'Mzima Garden Townhouse',
    location: 'Lavington',
    neighborhoodNote: 'Mzima Springs Enclave',
    type: 'Townhouse',
    price: 68000000,
    priceLabel: 'KSh 68,000,000',
    bedrooms: 5,
    bathrooms: 6,
    sizeSqFt: '4,500 sq ft',
    landSize: '0.15 Acres',
    status: 'Ready to Move In',
    image: IMG_KAREN,
    imagePosition: 'object-left',
    imageScale: 'scale-125',
    gallery: [
      { src: IMG_KAREN, caption: 'Private Garden Elevation', objectPosition: 'object-left' },
      { src: IMG_KILIMANI, caption: 'Bright Modern Living Area' },
      { src: IMG_RUNDA, caption: 'Gated Community Architecture' },
    ],
    shortDescription:
      'Tri-level luxury townhouse within an intimate gated enclave of eight homes, offering a private landscaped garden and sunlit rooftop terrace.',
    fullDescription:
      'Located in the quiet prestige of Mzima Springs, Lavington, this refined five-bedroom townhouse balances contemporary family living with lock-up convenience. Spanning three thoughtfully zoned levels, the home offers an open living lounge flowing directly to a private lawn, a sleek fitted kitchen with dry pantry, and a top-floor family lounge leading out to a sunset rooftop terrace.',
    features: [
      'Gated boutique estate of only 8 residences',
      'Private walled garden & outdoor patio',
      'Five all-en-suite spacious bedrooms',
      'Top-floor family room & rooftop lounge',
      'Fitted German kitchen with island',
      'Self-contained DSQ for two',
    ],
    amenities: [
      'Three private covered parking bays',
      '24-hour manned security gate & electric fence',
      'Solar water heating system',
      'Borehole and full estate backup power',
      'Minutes from Lavington Mall & top schools',
      'High-speed fiber ready',
    ],
  },
  {
    id: 'nyari-redhill-forest-villa',
    title: 'Redhill Forest Villa',
    location: 'Nyari',
    neighborhoodNote: 'Nyari Estate',
    type: 'Villa',
    price: 165000000,
    priceLabel: 'KSh 165,000,000',
    bedrooms: 5,
    bathrooms: 6,
    sizeSqFt: '7,600 sq ft',
    landSize: '0.5 Acres',
    status: 'For Sale',
    image: IMG_HERO,
    gallery: [
      { src: IMG_HERO, caption: 'Cantilevered Glass Villa at Twilight' },
      { src: IMG_MUTHAIGA, caption: 'Poolside Garden Terrace' },
      { src: IMG_WESTLANDS, caption: 'Warm Architectural Interiors' },
    ],
    shortDescription:
      'Architect-designed glass and natural stone sanctuary featuring a mirror-still infinity pool, cantilevered timber eaves, and private forest views.',
    fullDescription:
      'Set on a serene half-acre slope inside Nyari Estate, Redhill Forest Villa captures warm twilight light through double-height black steel glazing. The residence is anchored by an infinity-edge reflection pool aligned seamlessly with the main fireplace salon and cantilevered timber roof deck. Offering effortless access to Gigiri, Village Market, and international schools, it is a modern retreat built for refined Kenyan living.',
    features: [
      'Mirror-edge infinity pool overlooking trees',
      'Architectural cantilevered concrete & timber roof',
      'Double-height glass living pavilion with fireplace',
      'Five luxurious en-suite bedrooms',
      'Chef’s show kitchen & concealed service kitchen',
      'Executive home office overlooking the garden',
    ],
    amenities: [
      '0.5-acre secure gated compound',
      'Solar power inverter & backup generator',
      'Staff accommodation for three',
      'CCTV surveillance & electric fencing',
      'Private driveway with ample guest parking',
      'Close to UN Gigiri & Village Market',
    ],
  },
  {
    id: 'ruaka-two-rivers-parkview',
    title: 'Two Rivers Parkview',
    location: 'Ruaka',
    neighborhoodNote: 'Limuru Road Corridor',
    type: 'Townhouse',
    price: 38000000,
    priceLabel: 'KSh 38,000,000',
    bedrooms: 4,
    bathrooms: 5,
    sizeSqFt: '3,200 sq ft',
    landSize: '0.1 Acre',
    status: 'Ready to Move In',
    image: IMG_RUNDA,
    imagePosition: 'object-right',
    imageScale: 'scale-125',
    gallery: [
      { src: IMG_RUNDA, caption: 'Contemporary Facade & Palms', objectPosition: 'object-right' },
      { src: IMG_KILIMANI, caption: 'Open-Plan Kitchen & Dining' },
      { src: IMG_KAREN, caption: 'Parkland Estate Grounds' },
    ],
    shortDescription:
      'Modern four-bedroom gated townhouse minutes from Two Rivers Mall and the Northern Bypass, blending contemporary style with strong investment upside.',
    fullDescription:
      'Positioned along Nairobi’s fastest-appreciating residential corridor in Ruaka, Two Rivers Parkview combines sleek architectural lines, warm exterior lighting, and family-ready comfort. Residents enjoy proximity to premier retail, medical facilities, and effortless connectivity into Gigiri, Westlands, and Rosslyn. An exceptional choice for modern homeowners and yield-focused real estate investors alike.',
    features: [
      'Four spacious en-suite bedrooms',
      'Open-plan living room opening to private lawn',
      'Modern fitted kitchen with granite finishes',
      'Master suite with walk-in wardrobe & balcony',
      'Separate visitor cloakroom and storage pantry',
      'Domestic staff quarter included',
    ],
    amenities: [
      'Controlled gated community access',
      'Clubhouse & landscaped green parks',
      'Dedicated children’s play area',
      'Reliable borehole & standby power',
      'Two cabro-paved parking spaces',
      '5 minutes to Two Rivers Mall',
    ],
  },
];

export const STATS = [
  { value: '10+', label: 'Years Experience' },
  { value: '500+', label: 'Properties Sold' },
  { value: '1,000+', label: 'Happy Clients' },
  { value: '50+', label: 'Areas Covered' },
];

export const SERVICES = [
  {
    number: '01',
    title: 'Property Sales',
    description:
      'Curated acquisition and representation for Nairobi’s finest villas, penthouses, mansions, and luxury apartments — with transparent pricing and full due diligence.',
  },
  {
    number: '02',
    title: 'Property Rentals',
    description:
      'Executive leasing tailored for diplomats, multinational executives, and families seeking move-in-ready luxury homes in premier neighborhoods.',
  },
  {
    number: '03',
    title: 'Property Management',
    description:
      'End-to-end stewardship including tenant vetting, preventive maintenance, rent collection, and detailed quarterly performance reporting.',
  },
  {
    number: '04',
    title: 'Land Sales',
    description:
      'Prime serviced residential, diplomatic, and development plots across Karen, Runda, Nyari, Kitusuru, and emerging growth corridors with verified titles.',
  },
  {
    number: '05',
    title: 'Commercial Properties',
    description:
      'Grade-A office suites, retail flagships, mixed-use developments, and high-yield commercial assets across Westlands, Upper Hill, and Kilimani.',
  },
  {
    number: '06',
    title: 'Investment Advisory',
    description:
      'Strategic market valuation, yield forecasting, diaspora acquisition guidance, and portfolio structuring backed by a decade of Nairobi market insight.',
  },
];

export const WHY_CHOOSE_US = [
  {
    number: '01',
    title: 'Verified Listings',
    description:
      'Every title deed, county clearance, and property inspection is independently verified before a listing ever reaches your desk.',
  },
  {
    number: '02',
    title: 'Trusted Agents',
    description:
      'Experienced luxury advisors who know every street, school catchment, and value trend across Nairobi’s top 50+ neighborhoods.',
  },
  {
    number: '03',
    title: 'Legal Support',
    description:
      'Seamless coordination with reputable conveyancing advocates from letter of offer through title transfer and handover.',
  },
  {
    number: '04',
    title: 'Best Prices',
    description:
      'Data-backed valuation and skilled negotiation ensure you acquire or divest at genuinely competitive market value.',
  },
];

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  location: string;
  transaction: string;
  quote: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Dr. Wanjiku Kamau',
    role: 'Cardiologist & Homeowner',
    location: 'Karen, Nairobi',
    transaction: 'Acquired a 6-Bedroom Villa in Karen',
    quote:
      'From our first private viewing to title registration, Crisp International Properties handled every detail with rare professionalism. Their team saved us weeks of legal back-and-forth and negotiated terms far better than we expected.',
  },
  {
    id: 'test-2',
    name: 'David Ochieng',
    role: 'Managing Director, East Africa Logistics',
    location: 'Westlands, Nairobi',
    transaction: 'Purchased Westlands Penthouse & Commercial Suite',
    quote:
      'I have bought three properties in Nairobi through Crisp over the past four years. Every listing is genuinely verified, their market advice is honest, and you can reach them directly on WhatsApp whenever you need clarity.',
  },
  {
    id: 'test-3',
    name: 'Amina Hassan',
    role: 'Diaspora Investor',
    location: 'London / Kilimani',
    transaction: 'Invested in Two Luxury Apartments in Kilimani',
    quote:
      'Purchasing remotely from the UK felt effortless because Crisp gave us transparent video walkthroughs, reliable advocate introductions, and seamless tenant placement immediately after handover. Both units stayed occupied from month one.',
  },
];
