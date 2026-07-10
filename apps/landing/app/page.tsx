import FeaturesSection from '@/components/landing/features-section';
import HeroSection from '@/components/landing/hero-section';
import JourneySection from '@/components/landing/journey-section';

export default function Home() {
  return (
    <div className="relative overflow-hidden w-full min-h-screen bg-background">
      <div className="absolute top-[-10%] left-[20%] w-75 sm:w-125 h-75 sm:h-125 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse-slow" />
      <div className="absolute bottom-[20%] right-[10%] w-62.5 sm:w-100 h-62.5 sm:h-100 bg-secondary/10 rounded-full blur-3xl -z-10 animate-pulse-slow" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <HeroSection />
        <FeaturesSection />
        <JourneySection />
      </div>
    </div>
  );
}
