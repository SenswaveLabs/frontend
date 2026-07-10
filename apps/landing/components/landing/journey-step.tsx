import type { LucideIcon } from 'lucide-react';

interface JourneyStepProps {
  stepNumber: number;
  icon: LucideIcon;
  title: string;
  description: string;
  isLast?: boolean;
}

function JourneyStep({ stepNumber, icon: Icon, title, description, isLast = false }: JourneyStepProps) {
  return (
    <div className="flex gap-4 sm:gap-6 md:gap-8 items-stretch group">
      <div className="flex flex-col items-center">
        <div className="size-8 sm:size-10 rounded-full bg-background border-2 border-border flex items-center justify-center text-xs sm:text-sm font-bold select-none shrink-0">
          {stepNumber}
        </div>
        {!isLast && <div className="w-0.5 grow bg-linear-to-b from-border my-2" />}
      </div>
      <div className={`flex-1 ${!isLast ? 'pb-10' : ''}`}>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 text-primary">
              <Icon className="size-5" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-foreground">{title}</h3>
          </div>
          <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  );
}

export default JourneyStep;
