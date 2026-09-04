import fs from 'node:fs';
import path from 'node:path';
import { Metadata } from 'next';
import { parseMarkdown } from '@/components/markdown';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Understand how Senswave collects, uses, and protects your personal data.',
};

export default function PrivacyPolicyPage() {
  const filePath = path.join(process.cwd(), 'content/legal/privacy.md');
  const markdown = fs.readFileSync(filePath, 'utf8');

  return (
    <div className="w-full min-h-screen bg-surface">
      <div className="max-w-4xl mx-auto px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="prose dark:prose-invert max-w-none">{parseMarkdown(markdown)}</div>
      </div>
    </div>
  );
}
