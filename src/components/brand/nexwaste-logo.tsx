import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface NexWasteLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  href?: string;
}

const SIZE_MAP = {
  sm: {
    box: 'h-9 w-9',
    img: 36,
    title: 'text-[21px]',
    sub: 'text-[6.5px]',
  },
  md: {
    box: 'h-11 w-11',
    img: 44,
    title: 'text-[25px]',
    sub: 'text-[7px]',
  },
  lg: {
    box: 'h-12 w-12',
    img: 48,
    title: 'text-[28px]',
    sub: 'text-[7.5px]',
  },
} as const;

export function NexWasteLogo({
  className,
  size = 'md',
  showTagline = true,
  href = '/',
}: NexWasteLogoProps) {
  const s = SIZE_MAP[size];

  const content = (
    <span className={cn('inline-flex items-center gap-3 group select-none', className)}>
      <span
        className={cn(
          'relative inline-flex shrink-0 items-center justify-center rounded-full border border-[#1d3f6e] bg-[#071a36] p-1.5 transition-colors duration-300 group-hover:border-brand-green/60',
          s.box
        )}
      >
        <Image
          src="/logo-mark-dark.png"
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
            'font-display font-semibold tracking-[-0.02em] text-ink',
            s.title
          )}
        >
          Nex<span className="text-brand-green">Waste</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-1 font-sans font-medium uppercase tracking-[1.75px] text-ink-muted',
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
