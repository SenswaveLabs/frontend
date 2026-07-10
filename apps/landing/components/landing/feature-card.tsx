import type { LucideIcon } from 'lucide-react';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

function FeatureCard({ icon: Icon, title, description }: FeatureCardProps) {
  return (
    <div className="group rounded-2xl py-6">
      <div className="size-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-4">
        <Icon className="size-5" />
      </div>
      <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">{description}</p>
    </div>
  );
}

export default FeatureCard;
