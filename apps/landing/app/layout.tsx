import Footer from '@workspace/components/footer';
import Header from '@workspace/components/header';
import { cn } from '@workspace/ui/lib/utils';
import { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { connection } from 'next/server';
import { config, getRuntimeConfigScript } from '@/lib/config';
import '@workspace/ui/globals.css';
import '@workspace/ui/brand.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const fontMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://senswave.net'),
  title: {
    template: '%s | Senswave',
    default: 'Senswave | Smart Home Platform for DIY ESP8266 & ESP32 Devices',
  },
  description:
    'Connect DIY ESP8266 and ESP32 devices through MQTT, shape custom controls around your firmware, and manage your smart home from one cohesive dashboard.',
  keywords: [
    'smart home',
    'ESP8266',
    'ESP32',
    'MQTT',
    'DIY IoT',
    'home automation',
    'custom dashboard',
    'virtual devices',
    'Senswave',
  ],
  authors: [{ name: 'Senswave' }],
  creator: 'Senswave',
  publisher: 'Senswave',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Senswave | Smart Home Platform for DIY ESP8266 & ESP32 Devices',
    description:
      'Connect DIY ESP8266 and ESP32 devices through MQTT, shape custom controls around your firmware, and manage your smart home from one cohesive dashboard.',
    type: 'website',
    url: 'https://senswave.net',
    siteName: 'Senswave',
    locale: 'en_US',
    images: [
      {
        url: '/screen-1.webp',
        width: 646,
        height: 1440,
        alt: 'Senswave dashboard showing rooms and connected DIY devices',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Senswave | Smart Home Platform for DIY ESP8266 & ESP32 Devices',
    description:
      'Connect DIY ESP8266 and ESP32 devices through MQTT, shape custom controls around your firmware, and manage your smart home from one cohesive dashboard.',
    images: ['/screen-1.webp'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      '@id': 'https://senswave.net/#software',
      name: 'Senswave',
      operatingSystem: 'Android, Web',
      applicationCategory: 'HomeAutomationApplication',
      description:
        'Connect DIY ESP8266 and ESP32 devices through MQTT, build custom controls, and manage them from one cohesive dashboard.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      downloadUrl: 'https://play.google.com/store/apps/details?id=com.develite.senswave',
    },
    {
      '@type': 'WebSite',
      '@id': 'https://senswave.net/#website',
      url: 'https://senswave.net',
      name: 'Senswave',
      description: 'Smart Home platform for DIY ESP8266 and ESP32 devices',
    },
  ],
};

const action = {
  title: 'Get the Android app',
  href: 'https://play.google.com/store/apps/details?id=com.develite.senswave',
  newTab: true,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await connection();

  const links = [
    { title: 'Home', href: '/' },
    { title: 'FAQ', href: '/faq' },
    { title: 'Sign in', href: `${config.webAppUrl}/sign-in` },
  ];

  return (
    <html
      id="senswave-landing"
      lang="en"
      className={cn('antialiased', fontMono.variable, 'font-sans', geist.variable)}
      suppressHydrationWarning
    >
      <head>
        <script src="/theme-init.js" />
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Only validated public runtime settings are serialized; angle brackets are escaped.
          dangerouslySetInnerHTML={{ __html: getRuntimeConfigScript() }}
        />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Static Schema.org structured data
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <a
          href="#main-content"
          className="sr-only fixed top-3 left-3 z-100 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only"
        >
          Skip to content
        </a>
        <Header
          links={links}
          action={action}
        />
        <main
          id="main-content"
          className="flex-1"
          tabIndex={-1}
        >
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
