import { Cpu, Sliders, Users, Zap } from 'lucide-react';
import FeatureCard from './feature-card';

const featuresList = [
  {
    icon: Cpu,
    title: 'DIY Hardware Ready',
    description:
      'Designed specifically for esp8266, esp32, Arduino, and Raspberry Pi. Connect via local network or cloud protocols.',
  },
  {
    icon: Sliders,
    title: 'Tailored Dashboards',
    description:
      'Create UI components for switches, buttons, sliders, color wheels, and sensory data displays in minutes.',
  },
  {
    icon: Zap,
    title: 'Custom Actions',
    description:
      'Configure operations, trigger states, and send custom command formats matching your firmware structure.',
  },
  {
    icon: Users,
    title: 'Family Sharing',
    description:
      'Share dashboards easily across multiple household devices. Keep everyone in sync without complicated user setup.',
  },
];

function FeaturesSection() {
  return (
    <section className="py-16 relative">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Everything you need for DIY smart home dashboard
        </h2>
        <p className="mt-3 text-muted-foreground text-sm sm:text-base">
          No proprietary hubs, no subscription fees. Just your hardware and a beautiful interface.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 md:gap-16 ">
        {featuresList.map((feature) => (
          <FeatureCard
            key={feature.title}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
          />
        ))}
      </div>
    </section>
  );
}

export default FeaturesSection;
