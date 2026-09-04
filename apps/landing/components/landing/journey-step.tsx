interface JourneyStepProps {
  stepNumber: number;
  title: string;
  description: string;
}

function JourneyStep({ stepNumber, title, description }: JourneyStepProps) {
  return (
    <li className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 border-b py-6 sm:grid-cols-[3rem_minmax(12rem,0.8fr)_minmax(0,1.2fr)] sm:gap-6">
      <span className="font-mono text-sm text-secondary-foreground">{String(stepNumber).padStart(2, '0')}</span>
      <h3 className="font-medium">{title}</h3>
      <p className="col-start-2 leading-6 text-muted-foreground sm:col-start-3">{description}</p>
    </li>
  );
}

export default JourneyStep;
