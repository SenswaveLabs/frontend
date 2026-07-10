import { Metadata } from 'next';
import { parseMarkdown } from '@/components/markdown';
import { config } from '@/lib/config';

export const metadata: Metadata = {
  title: 'App Terms of Service',
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = 'force-dynamic';

export default async function AppTermsPage() {
  try {
    const res = await fetch(`${config.apiUrl}/api/v1/legal/terms`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`Server returned code ${res.status}`);
    }
    const data: { content: string } = await res.json();

    return (
      <div className="relative overflow-hidden w-full min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="prose dark:prose-invert max-w-none">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-6">
              Mobile Application Terms and Conditions
            </h1>
            {parseMarkdown(data.content)}
          </div>
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
        <div className="p-4 bg-destructive/10 rounded-full text-destructive mb-4">
          <svg
            className="w-8 h-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">Failed to load content</h2>
        <p className="text-muted-foreground text-sm max-w-sm mb-6">
          There was an error retrieving the document from our servers ({(error as Error).message}).
        </p>
        <a
          href="/legal/app/terms"
          className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-md bg-primary text-primary-foreground hover:bg-primary/95 transition-colors"
        >
          Try again
        </a>
      </div>
    );
  }
}
