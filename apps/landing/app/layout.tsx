import Footer from '@workspace/components/footer';
import Header from '@workspace/components/header';
import { cn } from '@workspace/ui/lib/utils';
import { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { config } from '@/lib/config';
import '@workspace/ui/globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const fontMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: {
    template: '%s | Senswave',
    default: 'Senswave',
  },
  description:
    'Turn your house into a smart home. Design custom devices, connect sensors, and enjoy personalized automations with ease.',
  openGraph: {
    title: 'Smart Home for your custom devices',
    description:
      'Turn your house into a smart home. Design custom devices, connect sensors, and enjoy personalized automations with ease.',
    type: 'website',
    url: 'https://senswave.net',
  },
};

const links = [
  {
    title: 'Home',
    href: '/',
  },
  {
    title: 'FAQ',
    href: '/faq',
  },
  {
    title: 'Sign in',
    href: `${config.webAppUrl}/sign-in`,
  },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn('antialiased', fontMono.variable, 'font-sans', geist.variable)}
      suppressHydrationWarning
    >
      <head>
        <script src="/theme-init.js" />
      </head>
      <body className="min-h-screen flex flex-col">
        <Header links={links} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
