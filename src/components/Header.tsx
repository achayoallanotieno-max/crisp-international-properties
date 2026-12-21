import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { WhatsAppIcon } from './WhatsAppIcon';
import { CONTACT, getWhatsAppUrl } from '../data/properties';

interface HeaderProps {
  onOpenSocialHub: () => void;
  onOpenVideo: () => void;
  onOpenDrive: () => void;
}

const NAV_LINKS: { href: string; label: string; view?: 'social' | 'video' | 'drive' }[] = [
  { href: '#properties', label: 'Properties' },
  { href: '#video', label: 'Video', view: 'video' },
  { href: '#social', label: 'Social Hub', view: 'social' },
  { href: '#drive', label: 'Drive', view: 'drive' },
  { href: '#contact', label: 'Contact' },
];

export function Header({ onOpenSocialHub, onOpenVideo, onOpenDrive }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#080808]/95 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-black/85 via-black/45 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Brand Logo */}
        <a
          href="#top"
          aria-label="Crisp International Properties Home"
          className="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A227] rounded-sm shrink-0"
        >
          <BrandLogo size="sm" />
        </a>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                if (link.view === 'social') {
                  e.preventDefault();
                  onOpenSocialHub();
                } else if (link.view === 'video') {
                  e.preventDefault();
                  onOpenVideo();
                } else if (link.view === 'drive') {
                  e.preventDefault();
                  onOpenDrive();
                }
              }}
              className="text-sm font-medium text-[#E5E2DB] hover:text-[#C9A227] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1px] after:bg-[#C9A227] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Always-Visible WhatsApp Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp ${CONTACT.contactPerson} at ${CONTACT.phoneDisplay}`}
            className="inline-flex items-center gap-2 sm:pl-1.5 sm:pr-4 sm:py-1.5 w-10 h-10 sm:w-auto sm:h-auto justify-center text-xs sm:text-[13px] font-semibold tracking-wide text-white bg-[#25D366] hover:bg-[#22BF5B] transition-colors rounded-full whitespace-nowrap shrink-0 tabular-nums shadow-md shadow-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
          >
            <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
            </span>
            <span className="hidden sm:inline">{CONTACT.phoneDisplay}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#F5F3EE] border border-white/15 hover:border-[#C9A227]/60 rounded-sm transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0A0A0A] border-t border-white/10 px-6 py-6">
          <nav className="flex flex-col space-y-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  setMobileOpen(false);
                  if (link.view === 'social') {
                    e.preventDefault();
                    onOpenSocialHub();
                  } else if (link.view === 'video') {
                    e.preventDefault();
                    onOpenVideo();
                  } else if (link.view === 'drive') {
                    e.preventDefault();
                    onOpenDrive();
                  }
                }}
                className="text-base font-medium text-[#F5F3EE] hover:text-[#C9A227] py-1.5 border-b border-white/5 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-5 pt-2 text-xs text-[#A9A49A] space-y-1.5">
            <p className="text-[#F5F3EE] font-medium tabular-nums">
              {CONTACT.secondaryPhoneDisplay}
            </p>
            <p className="text-[#C9A227] font-medium tabular-nums">
              {CONTACT.contactPerson} · {CONTACT.phoneDisplay}
            </p>
            <p>{CONTACT.location}</p>
            <p>{CONTACT.hours}</p>
          </div>
        </div>
      )}
    </header>
  );
}
