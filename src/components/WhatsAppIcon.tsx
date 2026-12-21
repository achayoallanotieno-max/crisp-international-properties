interface WhatsAppIconProps {
  className?: string;
}

export function WhatsAppIcon({ className = 'w-4 h-4' }: WhatsAppIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path d="M9.5 9.2c.2-.4.5-.5.8-.5h.6c.2 0 .4.1.5.3l.6 1.5c.1.2 0 .5-.1.6l-.5.5c-.1.1-.1.3 0 .4a5.7 5.7 0 0 0 2.5 2.5c.1.1.3.1.4 0l.5-.5c.1-.1.4-.2.6-.1l1.5.6c.2.1.3.3.3.5v.6c0 .3-.1.6-.5.8-.5.3-1.2.4-2 .1a8.8 8.8 0 0 1-5-5c-.3-.8-.2-1.5.1-2z" />
    </svg>
  );
}
