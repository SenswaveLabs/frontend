import { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';

import '@workspace/ui/globals.css';

export const metadata: Metadata = {
  title: {
    template: '%s | Senswave',
    default: 'Senswave Dashboard',
  },
};

import ThemeToggle from '@workspace/components/theme/toggle';
import { ScrollArea } from '@workspace/ui/components/scroll-area';
import { Toaster } from '@workspace/ui/components/sonner';
import { cn } from '@workspace/ui/lib/utils';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@workspace/ui/sidebar';
import { TooltipProvider } from '@workspace/ui/tooltip';
import { ActiveBreadcrumbs } from '@/components/active-breadcrumbs';
import { AppSidebar } from '@/components/app-sidebar/app-sidebar';
import { ConsentsModal } from '@/components/consents/consents-modal';
import { CurrentHomeProvider } from '@/components/providers/current-home-provider';
import { CurrentUserInitializer } from '@/components/providers/current-user-initializer';
import { LiveUpdatesProvider } from '@/components/providers/live-updates-provider';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const fontMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn('antialiased', fontMono.variable, 'font-sans', geist.variable)}
    >
      <head>
        <script src="/theme-init.js" />
      </head>
      <body className="overflow-hidden">
        <TooltipProvider>
          <CurrentHomeProvider>
            <LiveUpdatesProvider>
              <SidebarProvider className="h-svh overflow-hidden">
                <AppSidebar />
                <SidebarInset className="min-h-0 overflow-hidden">
                  <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b px-6 bg-background/50">
                    <div className="flex items-center gap-2">
                      <SidebarTrigger className="-ml-1" />
                      <ActiveBreadcrumbs />
                    </div>
                    <ThemeToggle />
                  </header>
                  <ScrollArea className="min-h-0">
                    <div className="p-6">{children}</div>
                  </ScrollArea>
                </SidebarInset>
              </SidebarProvider>
            </LiveUpdatesProvider>
          </CurrentHomeProvider>
        </TooltipProvider>
        <Toaster />
        <CurrentUserInitializer />
        <ConsentsModal />
      </body>
    </html>
  );
}
