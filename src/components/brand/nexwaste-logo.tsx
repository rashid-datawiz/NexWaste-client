import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface NexWasteLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  href?: string;
}

const SIZE_MAP = {
  sm: {
    box: 'h-9 w-9',
    img: 36,
    title: 'text-[19px]',
    sub: 'text-[8.5px]',
  },
  md: {
    box: 'h-11 w-11',
    img: 44,
    title: 'text-[22px]',
    sub: 'text-[9px]',
  },
  lg: {
    box: 'h-14 w-14',
    img: 54,
    title: 'text-[26px]',
    sub: 'text-[9.5px]',
  },
} as const;

export function NexWasteLogo({
  className,
  size = 'md',
  variant = 'light',
  showTagline = true,
  href = '/',
}: NexWasteLogoProps) {
  const s = SIZE_MAP[size];
  const isDarkSurface = variant === 'dark';

  const content = (
    <span className={cn('inline-flex items-center gap-3 group select-none', className)}>
      <span
        className={cn(
          'relative inline-flex shrink-0 items-center justify-center rounded-full p-1.5 transition-transform duration-300 group-hover:scale-105',
          isDarkSurface
            ? 'border border-white/20 bg-white/10 backdrop-blur-sm'
            : 'border border-[#d3e5d8] bg-eco-mist shadow-sm',
          s.box
        )}
      >
        <Image
          src={isDarkSurface ? '/logo-mark-dark.png' : '/logo-mark-light.png'}
          alt="NexWaste emblem"
          width={s.img}
          height={s.img}
          className="h-full w-full object-contain transition-transform duration-500 group-hover:rotate-12"
          priority
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-extrabold tracking-[-0.04em]',
            isDarkSurface ? 'text-white' : 'text-forest',
            s.title
          )}
        >
          Nex
          <span className={isDarkSurface ? 'text-eco-lime' : 'text-forest-mid'}>
            Waste
          </span>
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-1 font-bold uppercase tracking-[0.16em]',
              isDarkSurface ? 'text-white/70' : 'text-ink-muted',
              s.sub
            )}
          >
            Smart Waste &amp; Recycling
          </span>
        )}
      </span>
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} className="focus:outline-none">
      {content}
    </Link>
  );
}
