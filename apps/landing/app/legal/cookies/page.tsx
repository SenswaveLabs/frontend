import fs from 'node:fs';
import path from 'node:path';
import { Metadata } from 'next';
import CookiesSettingsClient from '@/components/legal/cookies-settings-client';
import { parseMarkdown } from '@/components/markdown';

export const metadata: Metadata = {
  title: 'Cookies Policy',
  description: 'Learn about how we use cookies and how to manage your cookie preferences on Senswave.',
};

export default function CookiesPolicyPage() {
  const filePath = path.join(process.cwd(), 'content/legal/cookies.md');
  const markdown = fs.readFileSync(filePath, 'utf8');

  return (
    <div className="relative overflow-hidden w-full min-h-screen bg-background">
      <div className="absolute top-[-10%] left-[20%] w-75 sm:w-125 h-75 sm:h-125 bg-primary/5 rounded-full blur-3xl -z-10 animate-pulse-slow" />
      <div className="absolute bottom-[20%] right-[10%] w-62.5 sm:w-100 h-62.5 sm:h-100 bg-secondary/5 rounded-full blur-3xl -z-10 animate-pulse-slow" />

      <div className="max-w-4xl mx-auto px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="prose dark:prose-invert max-w-none">{parseMarkdown(markdown)}</div>
        <CookiesSettingsClient />
      </div>
    </div>
  );
}
