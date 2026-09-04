'use client';

import { Button } from '@workspace/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/tooltip';

interface IconActionProps extends Omit<React.ComponentProps<typeof Button>, 'children'> {
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  tooltipSide?: React.ComponentProps<typeof TooltipContent>['side'];
}

function IconAction({ label, icon: Icon, tooltipSide = 'top', ...props }: IconActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            size="icon"
            aria-label={label}
            {...props}
          />
        }
      >
        <Icon aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent side={tooltipSide}>{label}</TooltipContent>
    </Tooltip>
  );
}

export { IconAction, type IconActionProps };
