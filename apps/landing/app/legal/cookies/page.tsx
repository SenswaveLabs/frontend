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
    <div className="w-full min-h-screen bg-surface">
      <div className="max-w-4xl mx-auto px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="prose dark:prose-invert max-w-none">{parseMarkdown(markdown)}</div>
        <CookiesSettingsClient />
      </div>
    </div>
  );
}
