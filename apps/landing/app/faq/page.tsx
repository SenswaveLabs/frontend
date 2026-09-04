import { Metadata } from 'next';
import FAQSection from '@/components/faq/faq-section';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Frequently Asked Questions about Senswave dashboard and DIY smart home integrations.',
};

function FAQPage() {
  return (
    <div className="w-full min-h-screen bg-surface">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col items-center">
          <span className="font-mono text-xs font-semibold tracking-wider text-secondary-foreground uppercase mb-3">
            Help & Documentation
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base max-w-xl leading-relaxed">
            Find answers to common questions about Senswave platform, devices virtualization, MQTT broker setup, and
            custom UI panels.
          </p>
        </div>

        <FAQSection />
      </div>
    </div>
  );
}

export default FAQPage;
