import { cn } from '@workspace/ui/lib/utils';

interface DataTableFrameProps extends React.ComponentProps<'section'> {
  label: string;
  description?: React.ReactNode;
  toolbar?: React.ReactNode;
}

export function DataTableFrame({ className, label, description, toolbar, children, ...props }: DataTableFrameProps) {
  return (
    <section
      aria-label={label}
      className={cn('overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10', className)}
      {...props}
    >
      {description || toolbar ? (
        <div className="flex flex-col gap-2 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : <span />}
          {toolbar}
        </div>
      ) : null}
      {children}
    </section>
  );
}
