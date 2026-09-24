import { Badge } from '@workspace/ui/badge';
import { cn } from '@workspace/ui/lib/utils';

type StatusTone = 'positive' | 'warning' | 'critical' | 'info' | 'neutral';

const toneClasses: Record<StatusTone, string> = {
  positive: 'border-positive-border bg-positive-surface text-positive-foreground',
  warning: 'border-warning-border bg-warning-surface text-warning-foreground',
  critical: 'border-critical-border bg-critical-surface text-critical-foreground',
  info: 'border-info-border bg-info-surface text-info-foreground',
  neutral: 'border-neutral-border bg-neutral-surface text-neutral-foreground',
};

interface StatusBadgeProps extends Omit<React.ComponentProps<typeof Badge>, 'children' | 'variant'> {
  label: string;
  tone?: StatusTone;
  indicator?: boolean;
  pulse?: boolean;
}

function StatusBadge({
  className,
  label,
  tone = 'neutral',
  indicator = false,
  pulse = false,
  ...props
}: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn('font-medium', toneClasses[tone], className)}
      {...props}
    >
      {indicator ? (
        <span
          aria-hidden="true"
          className={cn(
            'rounded-full',
            tone === 'positive' ? 'size-2 bg-positive ring-2 ring-positive/15' : 'size-1.5 bg-current',
            pulse && 'animate-pulse',
          )}
        />
      ) : null}
      {label}
    </Badge>
  );
}

export { StatusBadge, type StatusBadgeProps, type StatusTone };
