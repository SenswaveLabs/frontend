import { Button } from '@workspace/ui/button';
import { ArrowUpRightIcon } from 'lucide-react';
import Link from 'next/link';
import { config } from '@/lib/config';
import PhoneMockup from './phone-mockup';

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
          <PhoneMockup
            src="/screen-1.webp"
            alt="Senswave dashboard showing rooms and connected devices"
            theme="dark"
            sizes="(max-width: 640px) 140px, (max-width: 1024px) 195px, 230px"
            priority
            className="w-[140px] transition-transform duration-300 group-hover:-translate-y-1 sm:w-[195px] lg:w-[210px] xl:w-[230px]"
          />
          <figcaption className="mt-3 text-center font-mono text-xs text-muted-foreground">
            01 · Home overview
          </figcaption>
        </figure>

        {/* Phone 2: Device control (staggered) */}
        <figure className="group relative flex flex-col items-center translate-y-6 sm:translate-y-10 lg:translate-y-12">
          <PhoneMockup
            src="/screen-2.webp"
            alt="Senswave device control with a color wheel and power control"
            theme="dark"
            sizes="(max-width: 640px) 140px, (max-width: 1024px) 195px, 230px"
            priority
            className="w-[140px] transition-transform duration-300 group-hover:-translate-y-1 sm:w-[195px] lg:w-[210px] xl:w-[230px]"
          />
          <figcaption className="mt-3 text-center font-mono text-xs text-muted-foreground">
            02 · Device control
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export default HeroSection;
