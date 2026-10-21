import { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { connection } from 'next/server';

import '@workspace/ui/globals.css';
import '@workspace/ui/brand.css';
import '@/styles/theme.css';

export const metadata: Metadata = {
  title: {
    template: '%s | Senswave',
    default: 'Senswave Dashboard',
  },
};

import ThemeToggle from '@workspace/components/theme/toggle';
import { cn } from '@workspace/ui/lib/utils';
import { ScrollArea } from '@workspace/ui/scroll-area';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@workspace/ui/sidebar';
import { Toaster } from '@workspace/ui/sonner';
import { TooltipProvider } from '@workspace/ui/tooltip';
import { ActiveBreadcrumbs } from '@/components/active-breadcrumbs';
import { AppSidebar } from '@/components/app-sidebar/app-sidebar';
import { ConsentsModal } from '@/components/consents/consents-modal';
import { CurrentHomeProvider } from '@/components/providers/current-home-provider';
import { CurrentUserInitializer } from '@/components/providers/current-user-initializer';
import { LiveUpdatesProvider } from '@/components/providers/live-updates-provider';
import { getRuntimeConfigScript } from '@/lib/config';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const fontMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();

  return (
    <html
      id="senswave-web"
      lang="en"
      suppressHydrationWarning
      className={cn('antialiased', fontMono.variable, 'font-sans', geist.variable)}
    >
      <head>
        <script src="/theme-init.js" />
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Only validated public runtime settings are serialized; angle brackets are escaped.
          dangerouslySetInnerHTML={{ __html: getRuntimeConfigScript() }}
        />
      </head>
      <body className="overflow-hidden">
        <TooltipProvider>
          <CurrentHomeProvider>
            <LiveUpdatesProvider>
              <SidebarProvider className="h-svh overflow-hidden">
                <AppSidebar />
                <SidebarInset className="min-h-0 overflow-hidden">
                  <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-surface-raised/92 px-4 backdrop-blur-sm sm:px-6">
                    <div className="flex items-center gap-2">
                      <SidebarTrigger className="-ml-1" />
                      <ActiveBreadcrumbs />
                    </div>
                    <ThemeToggle />
                  </header>
                  <ScrollArea className="min-h-0">
                    <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">{children}</main>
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
