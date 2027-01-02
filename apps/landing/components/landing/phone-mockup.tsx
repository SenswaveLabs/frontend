import { cn } from '@workspace/ui/lib/utils';
import Image from 'next/image';

interface PhoneMockupProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

/**
 * Phone frame around an app screenshot of 646 x 1440 px. The screen is 48 px shorter than the
 * screenshot and aligned to its bottom, which crops the Android status bar: the rounded corners
 * would cut its clock and icons.
 */
function PhoneMockup({ src, alt, sizes, priority, className }: PhoneMockupProps) {
  return (
    <div
      className={cn(
        'rounded-[2rem] border border-zinc-800 bg-zinc-950 p-2 shadow-2xl shadow-black/40 ring-1 ring-white/10 sm:rounded-[2.5rem] sm:p-2.5',
        className,
      )}
    >
      <div className="relative aspect-[646/1392] w-full overflow-hidden rounded-[1.4rem] bg-black sm:rounded-[1.8rem]">
        <Image
          src={src}
          fill
          alt={alt}
          className="object-cover object-bottom"
          priority={priority}
          sizes={sizes}
        />
      </div>
    </div>
  );
}

export default PhoneMockup;
