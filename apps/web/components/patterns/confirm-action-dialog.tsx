'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@workspace/ui/alert-dialog';
import { Spinner } from '@workspace/ui/spinner';

interface ConfirmActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description: React.ReactNode;
  actionLabel: string;
  onAction: () => void | Promise<void>;
  pending?: boolean;
  disabled?: boolean;
  actionIcon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  variant?: React.ComponentProps<typeof AlertDialogAction>['variant'];
}

export function ConfirmActionDialog({
  open,
  onOpenChange,
  title,
  description,
  actionLabel,
  onAction,
  pending = false,
  disabled = false,
  actionIcon: ActionIcon,
  variant = 'destructive',
}: ConfirmActionDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!pending) onOpenChange(nextOpen);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={variant}
            disabled={pending || disabled}
            onClick={(event) => {
              event.preventDefault();
              void onAction();
            }}
          >
            {pending ? (
              <Spinner data-icon="inline-start" />
            ) : ActionIcon ? (
              <ActionIcon data-icon="inline-start" />
            ) : null}
            {actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
