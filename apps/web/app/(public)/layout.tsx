import { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';

import '@workspace/ui/globals.css';

export const metadata: Metadata = {
  title: {
    template: '%s | Senswave',
    default: 'Senswave',
  },
};

import Header from '@workspace/components/header';
import { Toaster } from '@workspace/ui/components/sonner';
import { cn } from '@workspace/ui/lib/utils';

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
        <Header links={[]} />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
