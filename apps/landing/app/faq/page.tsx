import { HelpCircle } from 'lucide-react';
import { Metadata } from 'next';
import FAQSection from '@/components/faq/faq-section';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Frequently Asked Questions about Senswave dashboard and DIY smart home integrations.',
};

function FAQPage() {
  return (
    <div className="relative overflow-hidden w-full min-h-screen bg-background">
      <div className="absolute top-[-10%] left-[20%] w-75 sm:w-125 h-75 sm:h-125 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse-slow" />
      <div className="absolute bottom-[20%] right-[10%] w-62.5 sm:w-100 h-62.5 sm:h-100 bg-secondary/10 rounded-full blur-3xl -z-10 animate-pulse-slow" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-primary/10 border border-primary/20 text-foreground mb-6 shadow-sm select-none">
            <HelpCircle className="size-3.5 text-primary" />
            <span>Got questions? We have answers.</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground mb-4">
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
