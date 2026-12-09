import { cn } from './ui';

/**
 * Pavilion Arch — mark geometris arsitektural untuk TeduhHR (PT Ruang Teduh Karya).
 * Lengkung portal ruang & balok peneduh horizontal.
 */
export function BrandMark({
  className,
  variant = 'terracotta',
}: {
  className?: string;
  variant?: 'terracotta' | 'light';
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center rounded-lg shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]',
        variant === 'terracotta' ? 'bg-brand-600 text-[#FDF3EF]' : 'bg-white/15 text-white ring-1 ring-white/25',
        className,
      )}
    >
      <svg viewBox="0 0 36 36" fill="none" className="size-8">
        <rect x="8" y="8.5" width="20" height="3.6" rx="1" fill="currentColor" />
        <path
          d="M10.5 27.5V19C10.5 14.86 13.86 11.5 18 11.5C22.14 11.5 25.5 14.86 25.5 19V27.5H21.2V19.2C21.2 17.43 19.77 16 18 16C16.23 16 14.8 17.43 14.8 19.2V27.5H10.5Z"
          fill="currentColor"
        />
        <rect
          x="16.2"
          y="21.5"
          width="3.6"
          height="6"
          rx="0.8"
          fill={variant === 'terracotta' ? '#F3C4B0' : 'currentColor'}
          fillOpacity={variant === 'terracotta' ? 1 : 0.6}
        />
      </svg>
    </span>
  );
}
