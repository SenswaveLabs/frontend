'use client';

import { Skeleton } from '@workspace/ui/skeleton';
import { User } from 'lucide-react';
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth';

export function SidebarUserProfile() {
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    useAuthStore.persist.rehydrate();
  }, []);

  if (!user?.email) {
    return (
      <div className="flex items-center gap-3 group-data-[collapsible=icon]:gap-0">
        <Skeleton className="size-8 rounded-full shrink-0" />
        <div className="transition-all duration-200 ease-linear max-w-40 overflow-hidden whitespace-nowrap flex-1 group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:opacity-0">
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 transition-all duration-200 ease-linear group-data-[collapsible=icon]:gap-0">
      <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground border">
        <User className="size-4" />
      </div>
      <div className="transition-all duration-200 ease-linear max-w-40 overflow-hidden whitespace-nowrap group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:opacity-0">
        <span className="text-xs font-medium truncate text-sidebar-foreground">{user.email}</span>
      </div>
    </div>
  );
}
