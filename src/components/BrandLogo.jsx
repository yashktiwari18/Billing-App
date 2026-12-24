export default function BrandLogo({ size = 'md', subtitle = 'Inventory & Billing' }) {
  const isLarge = size === 'lg';

  return (
    <div className="inline-flex items-center gap-2.5">
      <svg
        width={isLarge ? 38 : 32}
        height={isLarge ? 38 : 32}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="10" fill="#3d5a80" />
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="8"
          stroke="#7c98bd"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <path
          d="M11 12H19.5C22.2 12 24 13.4 24 15.6C24 17.2 23 18.4 21.4 18.9C23.3 19.4 24.5 20.8 24.5 22.8C24.5 25.3 22.5 27 19.4 27H11V12ZM14.4 17.8H18.8C20 17.8 20.7 17.1 20.7 16.1C20.7 15.1 20 14.5 18.8 14.5H14.4V17.8ZM14.4 24.4H19.1C20.4 24.4 21.1 23.7 21.1 22.5C21.1 21.3 20.4 20.6 19.1 20.6H14.4V24.4Z"
          fill="#ffffff"
        />
        <path d="M25.5 12H31V14.7H29.6V27H26.4V14.7H25.5V12Z" fill="#dbe4f0" />
      </svg>
      <div className="leading-tight">
        <div
          className={`font-bold tracking-tight text-slate-900 ${
            isLarge ? 'text-xl' : 'text-[15px]'
          }`}
        >
          Bhawani Trader
        </div>
        {subtitle && (
          <div className="text-[11px] font-medium text-slate-500">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}

