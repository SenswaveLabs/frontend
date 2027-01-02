'use client';

import { useState } from 'react';
import PhoneMockup from './phone-mockup';

interface ProductView {
  id: string;
  step: string;
  tab: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  image: string;
  imageTheme: 'dark' | 'light';
  alt: string;
}

const defaultView: ProductView = {
  id: 'dashboard',
  step: '01',
  tab: 'Dashboard',
  title: 'Home overview',
  subtitle: 'Daily monitoring',
  description: 'Rooms, devices, and live states stay easy to scan and control from one cohesive dashboard.',
  highlights: [
    'Rooms, devices, and live telemetry in one scanable overview',
    'Works with your own local or cloud MQTT broker',
  ],
  image: '/screen-1.webp',
  imageTheme: 'dark',
  alt: 'Senswave home overview with rooms and connected device cards',
};

const productViews: ProductView[] = [
  defaultView,
  {
    id: 'controls',
    step: '02',
    tab: 'Controls',
    title: 'Device control',
    subtitle: 'Firmware-aligned widgets',
    description:
      'Color wheels, brightness sliders, and toggle switches map directly to the operations your hardware exposes.',
    highlights: [
      'Color wheels, brightness sliders, and toggles shaped around firmware',
      'Direct bi-directional state updates with instant tactile response',
    ],
    image: '/screen-2.webp',
    imageTheme: 'dark',
    alt: 'Senswave device control with a color wheel and power control',
  },
  {
    id: 'automations',
    step: '03',
    tab: 'Automations',
    title: 'Automations',
    subtitle: 'Rules that run on their own',
    description:
      'Turn readings into actions: water the plants when the soil is dry or warm up the house when it gets cold.',
    highlights: [
      'Conditions on device values trigger commands to other devices',
      'Enable or pause each automation with one switch',
    ],
    image: '/screen-3.webp',
    imageTheme: 'light',
    alt: 'Senswave automation list with four enabled automations',
  },
  {
    id: 'sharing',
    step: '04',
    tab: 'Sharing',
    title: 'Home sharing',
    subtitle: 'One home for the household',
    description: 'Invite people to your home and choose whether they can view, control or manage it.',
    highlights: ['Invite by email with view, control or manage access', 'Change or remove access at any time'],
    image: '/screen-4.webp',
    imageTheme: 'light',
    alt: 'Senswave home settings with the people who have access to the home',
  },
];

function ProductShowcaseSection() {
  const [activeStep, setActiveStep] = useState(0);
  const currentView = productViews[activeStep] ?? defaultView;

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIndex = (index + 1) % productViews.length;
      setActiveStep(nextIndex);
      document.getElementById(`tab-${productViews[nextIndex]?.id}`)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIndex = (index - 1 + productViews.length) % productViews.length;
      setActiveStep(prevIndex);
      document.getElementById(`tab-${productViews[prevIndex]?.id}`)?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveStep(0);
      document.getElementById(`tab-${productViews[0]?.id}`)?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      const lastIndex = productViews.length - 1;
      setActiveStep(lastIndex);
      document.getElementById(`tab-${productViews[lastIndex]?.id}`)?.focus();
    }
  };

  return (
    <section className="py-16 sm:py-20 lg:py-24">
      {/* Section Header */}
      <div className="max-w-3xl">
        <span className="font-mono text-xs font-semibold tracking-wider text-secondary-foreground uppercase">
          Interactive Showcase
        </span>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Real controls, not placeholders.
        </h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
          Follow your home from the daily overview through device control, automations, and sharing.
        </p>
      </div>

      {/* Segmented Step Tabs */}
      <div
        role="tablist"
        aria-label="Product views"
        className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {productViews.map((view, index) => {
          const isActive = activeStep === index;
          return (
            <button
              key={view.id}
              role="tab"
              type="button"
              id={`tab-${view.id}`}
              tabIndex={isActive ? 0 : -1}
              aria-selected={isActive}
              aria-controls={`panel-${view.id}`}
              onClick={() => setActiveStep(index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:text-sm ${
                isActive
                  ? 'border-primary/60 bg-primary text-primary-foreground font-semibold shadow-xs'
                  : 'border-border bg-surface-raised text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
              }`}
            >
              <span
                className={`font-mono text-xs ${
                  isActive ? 'text-primary-foreground/90 font-bold' : 'text-secondary-foreground'
                }`}
              >
                {view.step}
              </span>
              <span className="truncate">{view.tab}</span>
            </button>
          );
        })}
      </div>

      {/* Showcase Stage */}
      <div
        id={`panel-${currentView.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${currentView.id}`}
        aria-live="polite"
        className="mt-6 rounded-3xl border border-border bg-surface-raised p-6 sm:p-10 lg:p-12"
      >
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Context & Highlights */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <span className="font-mono text-xs font-semibold tracking-wider text-secondary-foreground uppercase">
              {currentView.subtitle}
            </span>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              {currentView.title}
            </h3>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{currentView.description}</p>

            <ul className="mt-6 flex flex-col gap-3 text-sm sm:text-base">
              {currentView.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-3 text-foreground"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-secondary-foreground" />
                  <span className="text-muted-foreground leading-relaxed">{highlight}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column: Phone Mockup */}
          <div className="flex justify-center lg:col-span-5">
            <PhoneMockup
              src={currentView.image}
              alt={currentView.alt}
              theme={currentView.imageTheme}
              sizes="(max-width: 640px) 170px, (max-width: 1024px) 210px, 230px"
              priority={activeStep === 0}
              className="w-[170px] sm:w-[210px] lg:w-[230px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductShowcaseSection;
