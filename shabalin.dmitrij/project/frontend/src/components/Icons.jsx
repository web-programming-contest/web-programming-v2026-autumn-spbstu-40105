// Иконки из макета, перерисованные в SVG (цвет берётся из currentColor)

export function CatalogIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="0.5" y="0.5" width="6.5" height="6.5" rx="2.5" />
      <rect x="9" y="0.5" width="6.5" height="6.5" rx="2.5" />
      <rect x="0.5" y="9" width="6.5" height="6.5" rx="2.5" />
      <rect x="9" y="9" width="6.5" height="6.5" rx="2.5" />
    </svg>
  );
}

export function ProfileIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <circle cx="8" cy="4.2" r="3.7" />
      <path d="M0.8 15.5c0-3.6 3.2-6.2 7.2-6.2s7.2 2.6 7.2 6.2c0 .3-.2.5-.5.5H1.3c-.3 0-.5-.2-.5-.5z" />
    </svg>
  );
}

export function CartIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M0 1.2C0 .7.4.3.9.3h1.4c.6 0 1.1.4 1.3 1l.3 1.2h10.9c.6 0 1.1.6.9 1.2l-1.3 5.2c-.2.6-.7 1-1.3 1H5.3l.3 1.2h7.6c.5 0 .9.4.9.9s-.4.9-.9.9H5c-.4 0-.8-.3-.9-.7L1.9 2.1H.9C.4 2.1 0 1.7 0 1.2z" />
      <circle cx="5.8" cy="14.3" r="1.4" />
      <circle cx="12.2" cy="14.3" r="1.4" />
    </svg>
  );
}

export function StarIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <path
        fill="var(--star)"
        d="M10 1.3l2.5 5.3 5.8.7c.5.1.7.7.3 1l-4.3 4 1.1 5.7c.1.5-.4.9-.9.6L10 15.8l-5.1 2.8c-.5.3-1-.1-.9-.6l1.1-5.7-4.3-4c-.4-.3-.2-.9.3-1l5.8-.7L9.4 1.3c.2-.5 1-.5 1.2 0z"
      />
    </svg>
  );
}

export function ChevronIcon({ direction = 'right', size = 24 }) {
  const rotate = { right: 0, left: 180, down: 90, up: -90 }[direction];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: `rotate(${rotate}deg)` }}
      aria-hidden="true"
    >
      <path d="M9 4.5l7.5 7.5L9 19.5" />
    </svg>
  );
}

export function CloseIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M3 3l10 10M13 3L3 13" />
    </svg>
  );
}

export function LogoutIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 1.5H3.2c-.9 0-1.7.8-1.7 1.7v9.6c0 .9.8 1.7 1.7 1.7H6" />
      <path d="M10.5 11.5L14 8l-3.5-3.5M14 8H5.5" />
    </svg>
  );
}

export function CheckIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 7.3l3 3 6-6.3" />
    </svg>
  );
}
