import { Phone, MapPin, Clock, ExternalLink } from 'lucide-react';
import {
  CONTACT,
  LOCATIONS,
  SOCIAL_LINKS,
  PropertyLocation,
  getWhatsAppUrl,
} from '../data/properties';
import { BrandLogo } from './BrandLogo';
import { WhatsAppIcon } from './WhatsAppIcon';
import { YouTubeIcon, InstagramIcon, TikTokIcon } from './SocialIcons';

interface FooterProps {
  onSelectLocation: (location: PropertyLocation) => void;
  onOpenSocialHub: () => void;
  onOpenVideo: () => void;
  onOpenDrive: () => void;
}

export function Footer({
  onSelectLocation,
  onOpenSocialHub,
  onOpenVideo,
  onOpenDrive,
}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#060606] border-t border-white/10 pt-16 sm:pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-6">
            <BrandLogo size="md" showTagline />
            <p className="text-sm text-[#A9A49A] leading-relaxed max-w-sm">
              Trusted luxury real estate advisory in Nairobi, Kenya — connecting
              discerning buyers, families, diplomats, and investors with verified
              residences and prime land.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 pl-2 pr-5 py-2 text-xs sm:text-sm font-semibold tracking-wide text-white bg-[#25D366] hover:bg-[#22BF5B] rounded-full transition-colors whitespace-nowrap shadow-md shadow-black/30"
              >
                <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                </span>
                WhatsApp · {CONTACT.phoneDisplay}
              </a>
            </div>

            {/* Social Media Handles */}
            <div className="pt-1">
              <p className="text-xs text-[#A9A49A] mb-3">Follow Our Socials</p>
              <div className="flex items-center gap-2.5">
                <a
                  href={SOCIAL_LINKS.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-9 h-9 rounded-full bg-[#25D366] hover:bg-[#2BE170] text-white flex items-center justify-center transition-transform hover:scale-105"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                </a>
                <a
                  href={SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-9 h-9 rounded-full bg-[#FF0000] hover:bg-[#FF1F1F] text-white flex items-center justify-center transition-transform hover:scale-105"
                >
                  <YouTubeIcon className="w-4 h-4" />
                </a>
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:brightness-110 text-white flex items-center justify-center transition-transform hover:scale-105"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a
                  href={SOCIAL_LINKS.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="w-9 h-9 rounded-full bg-[#151515] hover:bg-[#222] text-white border border-white/25 flex items-center justify-center transition-transform hover:scale-105"
                >
                  <TikTokIcon className="w-4 h-4" />
                </a>
                <a
                  href={SOCIAL_LINKS.phone}
                  aria-label="Call us"
                  className="w-9 h-9 rounded-full bg-[#0EA5B7] hover:bg-[#12BCD0] text-white flex items-center justify-center transition-transform hover:scale-105"
                >
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-lg font-semibold text-[#F5F3EE] mb-4">
              Explore
            </h3>
            <ul className="space-y-3 text-sm text-[#A9A49A]">
              <li>
                <a href="#top" className="hover:text-[#C9A227] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#properties"
                  className="hover:text-[#C9A227] transition-colors"
                >
                  Featured Properties
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#C9A227] transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="#services"
                  className="hover:text-[#C9A227] transition-colors"
                >
                  Services
                </a>
              </li>
              <li>
                <a
                  href="#testimonials"
                  className="hover:text-[#C9A227] transition-colors"
                >
                  Testimonials
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenVideo}
                  className="inline-flex items-center gap-1.5 text-[#C9A227] hover:text-[#DFB83A] transition-colors text-left"
                >
                  <span>Promo Video & Audio</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSocialHub}
                  className="inline-flex items-center gap-1.5 text-[#C9A227] hover:text-[#DFB83A] transition-colors text-left"
                >
                  <span>Social Bio Page</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenDrive}
                  className="inline-flex items-center gap-1.5 text-[#C9A227] hover:text-[#DFB83A] transition-colors text-left"
                >
                  <span>Google Drive Vault</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </button>
              </li>
            </ul>
          </div>

          {/* Prime Nairobi Areas */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-lg font-semibold text-[#F5F3EE] mb-4">
              Prime Locations
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-[#A9A49A]">
              {LOCATIONS.map((location) => (
                <li key={location}>
                  <button
                    type="button"
                    onClick={() => onSelectLocation(location)}
                    className="hover:text-[#C9A227] transition-colors text-left"
                  >
                    {location}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact Details */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-lg font-semibold text-[#F5F3EE] mb-4">
              Contact Details
            </h3>
            <ul className="space-y-4 text-sm text-[#CFCAC0]">
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#C9A227] mt-0.5 shrink-0" />
                <div className="space-y-1.5">
                  <a
                    href={CONTACT.secondaryPhoneHref}
                    className="block hover:text-[#C9A227] transition-colors tabular-nums"
                  >
                    {CONTACT.secondaryPhoneDisplay}
                  </a>
                  <div>
                    <p className="text-xs text-[#C9A227] font-medium">
                      {CONTACT.contactPerson}
                    </p>
                    <a
                      href={CONTACT.phoneHref}
                      className="block hover:text-[#C9A227] transition-colors tabular-nums"
                    >
                      {CONTACT.phoneDisplay}
                    </a>
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C9A227] mt-0.5 shrink-0" />
                <span>{CONTACT.location}</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#C9A227] mt-0.5 shrink-0" />
                <span>{CONTACT.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E8980]">
          <p>
            © {year} {CONTACT.companyName}. All rights reserved.
          </p>
          <p className="tracking-[0.16em] uppercase text-[#A9A49A]">
            {CONTACT.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
