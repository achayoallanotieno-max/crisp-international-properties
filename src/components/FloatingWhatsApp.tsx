import { CONTACT, getWhatsAppUrl } from '../data/properties';
import { WhatsAppIcon } from './WhatsAppIcon';

export function FloatingWhatsApp() {
  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with ${CONTACT.contactPerson} on WhatsApp at ${CONTACT.phoneDisplay}`}
      title={`WhatsApp · ${CONTACT.contactPerson} (${CONTACT.phoneDisplay})`}
      className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#25D366] hover:bg-[#22BF5B] text-white flex items-center justify-center shadow-xl shadow-black/50 transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
    >
      <WhatsAppIcon className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
    </a>
  );
}
