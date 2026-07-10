import { Sparkles } from 'lucide-react';
import Image from 'next/image';

function HeroSection() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center mb-16 lg:mb-24">
      <div className="lg:col-span-7 flex flex-col items-start text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-primary/10 border border-primary/20 text-foreground mb-6 shadow-sm select-none">
          <Sparkles className="size-3.5 text-primary" />
          <span>Next-gen smart home dashboard creator</span>
        </div>

        <div className="mb-6">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none overflow-hidden h-[1.25em] py-1">
            <span className="flex flex-col animate-text-slide">
              <span className="h-[1.25em] bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                Smart Home
              </span>
              <span className="h-[1.25em] bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                Your Home
              </span>
              <span className="h-[1.25em] bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                Smart Home
              </span>
            </span>
          </h1>
          <p className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none text-foreground mt-1">
            Your Way
          </p>
        </div>

        <p className="text-muted-foreground text-base sm:text-lg max-w-2xl leading-relaxed mb-8">
          Bring your smart home ideas to life. Design custom device dashboards in minutes and share them effortlessly
          with your family. Connect lights, sensors, create personalized automations, and enjoy a smarter, more
          convenient home experience without technical hassle.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="group relative rounded-2xl py-4">
            <span className="block text-xs font-medium text-muted-foreground mb-2">Get the App on Android</span>
            <a
              href="https://play.google.com/store/apps/details?id=com.develite.senswave"
              target="_blank"
              rel="noopener noreferrer"
              className="block focus:outline-none"
            >
              <Image
                src="/google-play.png"
                width={300}
                height={89}
                alt="Get it on Google Play"
                priority
                className="h-14 w-auto"
              />
            </a>
          </div>
          <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:pl-2">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              Fully compatible with esp8266 & esp32
            </span>
            <span>Custom panels, zero server fees</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end min-h-87.5 sm:min-h-120 w-full">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-55 sm:w-80 h-55 sm:h-80 bg-primary/20 rounded-full blur-3xl -z-10" />

        <div className="relative z-10 w-40 sm:w-55 rounded-2xl border-4 sm:border-[6px] border-neutral-900 dark:border-neutral-800 shadow-2xl overflow-hidden transform -rotate-3 hover:rotate-0 hover:scale-102 transition-all duration-500 animate-float-slow">
          <Image
            src="/screen-1.webp"
            width={340}
            height={700}
            alt="Senswave App Dashboard Screen"
            className="w-full h-auto"
            priority
          />
        </div>

        <div className="absolute top-12 right-2 sm:right-10 lg:right-2 z-20 w-40 sm:w-55 rounded-2xl border-4 sm:border-[6px] border-neutral-900 dark:border-neutral-800 shadow-2xl overflow-hidden transform rotate-6 hover:rotate-0 hover:scale-102 transition-all duration-500 animate-float-delayed">
          <Image
            src="/screen-2.webp"
            width={340}
            height={700}
            alt="Senswave App Control Screen"
            className="w-full h-auto"
            priority
          />
        </div>
      </div>
    </div>
  );
}

export default HeroSection;
