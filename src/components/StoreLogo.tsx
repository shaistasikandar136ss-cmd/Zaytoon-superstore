interface StoreLogoProps {
  storeName: string;
  logoUrl?: string;
  variant?: 'dark-text' | 'light-text';
  compact?: boolean;
}

export function StoreLogo({
  storeName,
  logoUrl,
  variant = 'dark-text',
  compact = false,
}: StoreLogoProps) {
  const textColor = variant === 'light-text' ? 'text-[#FFF8E7]' : 'text-[#1B5E20]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={storeName}
          className="h-9 w-9 rounded-xl object-cover shrink-0"
          referrerPolicy="no-referrer"
        />
      ) : (
        <svg
          width={compact ? 32 : 36}
          height={compact ? 32 : 36}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M22 23V19C22 13.477 26.477 9 32 9C37.523 9 42 13.477 42 19V23"
            stroke={variant === 'light-text' ? '#A5D6A7' : '#1B5E20'}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect
            x="12"
            y="21"
            width="40"
            height="34"
            rx="9"
            fill={variant === 'light-text' ? '#2E7D32' : '#2E7D32'}
          />
          <path
            d="M29.5 31.5C26.5 32.3 24.5 35 24.5 38.3C24.5 42.3 27.7 45.5 31.7 45.5C34.4 45.5 36.8 44 38 41.7C35.2 42.6 32.1 41.2 31 38.5C29.9 35.8 30.8 32.8 32.9 31.3C31.8 31.1 30.6 31.2 29.5 31.5Z"
            fill="#FFF8E7"
          />
          <path
            d="M35.8 28.8C38.5 29.8 40.3 32.4 40.3 35.3C37.4 35.3 35 33.4 34.1 30.7C34.6 29.9 35.2 29.3 35.8 28.8Z"
            fill="#C9A227"
          />
        </svg>
      )}
      <span
        className={`font-heading font-bold tracking-tight ${
          compact ? 'text-base' : 'text-lg sm:text-xl'
        } ${textColor}`}
      >
        {storeName}
      </span>
    </span>
  );
}
