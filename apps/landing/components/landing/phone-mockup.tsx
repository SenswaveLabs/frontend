import { cn } from '@workspace/ui/lib/utils';
import Image from 'next/image';

interface PhoneMockupProps {
  src: string;
  alt: string;
  /** App theme in the screenshot. The space above and below it gets the same background. */
  theme: 'dark' | 'light';
  sizes: string;
  priority?: boolean;
  className?: string;
}

/**
 * Phone frame around an app screenshot of 646 x 1440 px, with the proportions of the Google Play
 * graphics. The aspect ratio is on the image, not on the frame, so the screenshot is never cropped
 * and the corners stay clear of the status bar.
 */
function PhoneMockup({ src, alt, theme, sizes, priority, className }: PhoneMockupProps) {
  return (
    <div
      className={cn(
        'rounded-[1rem] bg-[#3a342a] p-[3px] shadow-[0_16px_28px_-6px_rgb(27_16_0/0.45)] sm:rounded-[1.625rem] sm:p-[5px]',
        className,
      )}
    >
      <div
        className={cn(
          'overflow-hidden rounded-[0.8125rem] py-[3px] sm:rounded-[1.3125rem] sm:py-1',
          theme === 'dark' ? 'bg-[#100c07]' : 'bg-[#f8f7f1]',
        )}
      >
        <div className="relative aspect-[646/1440] w-full">
          <Image
            src={src}
            fill
            alt={alt}
            className="object-cover"
            priority={priority}
            sizes={sizes}
          />
        </div>
      </div>
    </div>
  );
}

export default PhoneMockup;
