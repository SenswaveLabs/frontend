import { Button } from '@workspace/ui/button';
import { ArrowUpRightIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { config } from '@/lib/config';

const googlePlayUrl = 'https://play.google.com/store/apps/details?id=com.develite.senswave';

const proofPoints = ['ESP8266 / ESP32', 'MQTT-backed', 'Custom dashboards'];

function HeroSection() {
  return (
    <section className="grid items-center gap-10 pt-8 pb-14 sm:pt-12 sm:pb-16 lg:grid-cols-12 lg:gap-12 lg:pt-16 lg:pb-20">
      <div className="lg:col-span-6">
        <h1 className="max-w-3xl text-4xl leading-[1.05] font-semibold tracking-[-0.04em] text-balance sm:text-5xl lg:text-6xl">
          Build the device. Make it part of your home.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
          Connect ESP8266 and ESP32 hardware through MQTT, shape controls around your firmware, and bring every device
          into one shared dashboard.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            nativeButton={false}
            render={
              <a
                href={googlePlayUrl}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            Get the Android app
            <ArrowUpRightIcon
              aria-hidden="true"
              data-icon="inline-end"
            />
            <span className="sr-only"> (opens in a new tab)</span>
          </Button>
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href={`${config.webAppUrl}/sign-in`} />}
          >
            Open Web App
          </Button>
        </div>

        <ul
          aria-label="Platform highlights"
          className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground"
        >
          {proofPoints.map((point) => (
            <li
              key={point}
              className="flex items-center gap-2"
            >
              <span className="size-1.5 rounded-full bg-secondary-foreground" />
              {point}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative flex items-start justify-center gap-4 sm:gap-6 pt-6 sm:pt-10 lg:col-span-6 lg:justify-end lg:pt-0">
        {/* Phone 1: Home overview */}
        <figure className="group relative flex flex-col items-center">
          <div className="relative aspect-[646/1440] w-[140px] sm:w-[195px] lg:w-[210px] xl:w-[230px] rounded-[2rem] sm:rounded-[2.5rem] bg-zinc-950 p-2 sm:p-2.5 ring-1 ring-white/10 shadow-2xl shadow-black/40 border border-zinc-800 transition-transform duration-300 group-hover:-translate-y-1">
            {/* Top speaker / sensor notch */}
            <div
              className="pointer-events-none absolute top-2.5 sm:top-3 left-1/2 z-20 -translate-x-1/2 h-2.5 w-14 sm:h-3 sm:w-18 rounded-full bg-zinc-900/95 ring-1 ring-white/10 flex items-center justify-center"
              aria-hidden="true"
            >
              <div className="size-1 sm:size-1.5 rounded-full bg-zinc-800 ring-1 ring-zinc-700" />
            </div>
            {/* Screen frame */}
            <div className="relative h-full w-full overflow-hidden rounded-[1.4rem] sm:rounded-[1.8rem] bg-black">
              <Image
                src="/screen-1.webp"
                fill
                alt="Senswave dashboard showing rooms and connected devices"
                className="object-cover"
                priority
                sizes="(max-width: 640px) 140px, (max-width: 1024px) 195px, 230px"
              />
            </div>
          </div>
          <figcaption className="mt-3 text-center font-mono text-xs text-muted-foreground">
            01 · Home overview
          </figcaption>
        </figure>

        {/* Phone 2: Device control (staggered) */}
        <figure className="group relative flex flex-col items-center translate-y-6 sm:translate-y-10 lg:translate-y-12">
          <div className="relative aspect-[646/1440] w-[140px] sm:w-[195px] lg:w-[210px] xl:w-[230px] rounded-[2rem] sm:rounded-[2.5rem] bg-zinc-950 p-2 sm:p-2.5 ring-1 ring-white/10 shadow-2xl shadow-black/40 border border-zinc-800 transition-transform duration-300 group-hover:-translate-y-1">
            {/* Top speaker / sensor notch */}
            <div
              className="pointer-events-none absolute top-2.5 sm:top-3 left-1/2 z-20 -translate-x-1/2 h-2.5 w-14 sm:h-3 sm:w-18 rounded-full bg-zinc-900/95 ring-1 ring-white/10 flex items-center justify-center"
              aria-hidden="true"
            >
              <div className="size-1 sm:size-1.5 rounded-full bg-zinc-800 ring-1 ring-zinc-700" />
            </div>
            {/* Screen frame */}
            <div className="relative h-full w-full overflow-hidden rounded-[1.4rem] sm:rounded-[1.8rem] bg-black">
              <Image
                src="/screen-2.webp"
                fill
                alt="Senswave device control with a color wheel and power control"
                className="object-cover"
                priority
                sizes="(max-width: 640px) 140px, (max-width: 1024px) 195px, 230px"
              />
            </div>
          </div>
          <figcaption className="mt-3 text-center font-mono text-xs text-muted-foreground">
            02 · Device control
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export default HeroSection;
