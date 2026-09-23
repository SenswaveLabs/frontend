import { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { connection } from 'next/server';

import '@workspace/ui/globals.css';
import '@workspace/ui/brand.css';
import '@/styles/theme.css';

export const metadata: Metadata = {
  title: {
    template: '%s | Senswave',
    default: 'Senswave',
  },
};

import Header from '@workspace/components/header';
import { cn } from '@workspace/ui/lib/utils';
import { Toaster } from '@workspace/ui/sonner';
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
        <a
          href="#main-content"
          className="sr-only fixed top-3 left-3 z-100 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only"
        >
          Skip to content
        </a>
        <Header links={[]} />
        <main
          id="main-content"
          tabIndex={-1}
        >
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
