import { useState, useEffect, FormEvent } from 'react';
import { Phone, MapPin, Clock, CheckCircle2, Mail } from 'lucide-react';
import { CONTACT, getWhatsAppUrl } from '../data/properties';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ContactSectionProps {
  prefilledSubject?: string;
}

export function ContactSection({ prefilledSubject }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [interest, setInterest] = useState('Buy a Residence');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefilledSubject) {
      setInterest('Schedule Private Viewing');
      setMessage(`I would like to schedule a private viewing for ${prefilledSubject}.`);
      setSubmitted(false);
    }
  }, [prefilledSubject]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedContact = contact.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (trimmedContact.length < 6) {
      setError('Please provide a valid phone number or email address.');
      return;
    }

    setSubmitted(true);
  };

  const handleReset = () => {
    setName('');
    setContact('');
    setInterest('Buy a Residence');
    setMessage('');
    setError('');
    setSubmitted(false);
  };

  const whatsappDirectMsg = `Hello Crisp International Properties, my name is ${
    name.trim() || 'a prospective client'
  }. I would like to enquire about: ${interest}. ${message.trim()}`;

  return (
    <section
      id="contact"
      className="py-20 sm:py-28 bg-[#0C0C0B] border-t border-white/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Direct Details */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#C9A227] mb-3">
                Private Advisory
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F5F3EE] leading-[1.1]">
                Speak With Our Nairobi Advisors
              </h2>
              <p className="mt-4 text-[15px] text-[#A9A49A] leading-relaxed max-w-md">
                Whether you are acquiring a family residence, investing from the
                diaspora, or listing a premier property, our senior team responds
                promptly and discreetly.
              </p>
            </div>

            <div className="space-y-5 pt-4 border-t border-white/10">
              <div className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-[#C9A227] mt-0.5 shrink-0" />
                <div className="space-y-1.5">
                  <p className="text-xs text-[#A9A49A]">Phone & WhatsApp</p>
                  <a
                    href={CONTACT.secondaryPhoneHref}
                    className="block text-base font-semibold text-[#F5F3EE] hover:text-[#C9A227] transition-colors tabular-nums"
                  >
                    {CONTACT.secondaryPhoneDisplay}
                  </a>
                  <div>
                    <p className="text-xs text-[#C9A227] font-medium">
                      {CONTACT.contactPerson}
                    </p>
                    <a
                      href={CONTACT.phoneHref}
                      className="block text-base font-semibold text-[#F5F3EE] hover:text-[#C9A227] transition-colors tabular-nums"
                    >
                      {CONTACT.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-[#C9A227] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-[#A9A49A] mb-0.5">Office Location</p>
                  <p className="text-base font-medium text-[#F5F3EE]">
                    {CONTACT.location}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="w-5 h-5 text-[#C9A227] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-[#A9A49A] mb-0.5">Business Hours</p>
                  <p className="text-base font-medium text-[#F5F3EE]">
                    {CONTACT.hours}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-[#C9A227] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-[#A9A49A] mb-0.5">Email Desk</p>
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="text-base font-medium text-[#F5F3EE] hover:text-[#C9A227] transition-colors"
                  >
                    {CONTACT.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={getWhatsAppUrl(whatsappDirectMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 pl-2 pr-6 py-2 text-sm font-semibold text-white bg-[#25D366] hover:bg-[#22BF5B] rounded-full transition-colors whitespace-nowrap shadow-md shadow-black/30"
              >
                <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                </span>
                WhatsApp · {CONTACT.contactPerson}
              </a>
            </div>
          </div>

          {/* Right Column: Validated Consultation Form */}
          <div className="lg:col-span-7 bg-[#111110] border border-white/10 p-6 sm:p-10">
            {submitted ? (
              <div className="py-10 text-center space-y-5">
                <CheckCircle2 className="w-12 h-12 text-[#C9A227] mx-auto stroke-[1.5]" />
                <h3 className="font-display text-3xl font-semibold text-[#F5F3EE]">
                  Enquiry Received
                </h3>
                <p className="text-sm text-[#CFCAC0] max-w-md mx-auto leading-relaxed">
                  Thank you, <span className="text-[#F5F3EE] font-medium">{name}</span>.
                  Our Nairobi advisory team will reach out to{' '}
                  <span className="text-[#F5F3EE] font-medium">{contact}</span>{' '}
                  during office hours ({CONTACT.hours}). For an immediate response,
                  continue on WhatsApp below.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
                  <a
                    href={getWhatsAppUrl(whatsappDirectMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#25D366] hover:bg-[#22BF5B] rounded-full transition-colors whitespace-nowrap"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    Send via WhatsApp Now
                  </a>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-5 py-3 text-sm font-medium text-[#DDD8CE] border border-white/20 hover:border-[#C9A227] rounded-sm transition-colors whitespace-nowrap"
                  >
                    New Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F3EE]">
                    Request a Private Viewing
                  </h3>
                  <p className="mt-1 text-sm text-[#A9A49A]">
                    Leave your details and a senior property advisor will contact
                    you personally.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="px-4 py-3 text-sm text-[#F5D6C6] bg-[#3B1D14] border border-[#9E4E34]/50 rounded-sm"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#CFCAC0] mb-2"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Samuel Mwangi"
                      className="w-full px-4 py-3 text-sm bg-[#090908] text-[#F5F3EE] placeholder:text-[#6E6A62] border border-white/15 focus:border-[#C9A227] focus:outline-none rounded-sm transition-colors"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-info"
                      className="block text-xs font-medium text-[#CFCAC0] mb-2"
                    >
                      Phone Number or Email
                    </label>
                    <input
                      id="contact-info"
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="+254 700 000 000"
                      className="w-full px-4 py-3 text-sm bg-[#090908] text-[#F5F3EE] placeholder:text-[#6E6A62] border border-white/15 focus:border-[#C9A227] focus:outline-none rounded-sm transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-interest"
                    className="block text-xs font-medium text-[#CFCAC0] mb-2"
                  >
                    How Can We Assist You?
                  </label>
                  <select
                    id="contact-interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-[#090908] text-[#F5F3EE] border border-white/15 focus:border-[#C9A227] focus:outline-none rounded-sm transition-colors"
                  >
                    <option value="Buy a Residence">Buy a Residence</option>
                    <option value="Schedule Private Viewing">
                      Schedule Private Viewing
                    </option>
                    <option value="Luxury Property Rental">
                      Luxury Property Rental
                    </option>
                    <option value="Sell or List a Property">
                      Sell or List a Property
                    </option>
                    <option value="Land & Commercial Investment">
                      Land & Commercial Investment
                    </option>
                    <option value="Diaspora Advisory">Diaspora Advisory</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#CFCAC0] mb-2"
                  >
                    Preferred Location or Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share preferred neighborhoods (e.g. Karen, Runda, Westlands), timeline, or questions..."
                    className="w-full px-4 py-3 text-sm bg-[#090908] text-[#F5F3EE] placeholder:text-[#6E6A62] border border-white/15 focus:border-[#C9A227] focus:outline-none rounded-sm transition-colors resize-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <p className="text-xs text-[#8E8980]">
                    Private & confidential consultation.
                  </p>
                  <button
                    type="submit"
                    className="px-7 py-3.5 text-sm font-semibold tracking-wide text-[#080808] bg-[#C9A227] hover:bg-[#DFB83A] rounded-sm transition-colors whitespace-nowrap"
                  >
                    Submit Enquiry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
