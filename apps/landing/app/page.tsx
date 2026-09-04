import ClosingCtaSection from '@/components/landing/closing-cta-section';
import FeaturesSection from '@/components/landing/features-section';
import HeroSection from '@/components/landing/hero-section';
import JourneySection from '@/components/landing/journey-section';
import ProductShowcaseSection from '@/components/landing/product-showcase-section';

export default function Home() {
  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <HeroSection />
        <FeaturesSection />
        <JourneySection />
        <ProductShowcaseSection />
        <ClosingCtaSection />
      </div>
    </div>
  );
}
