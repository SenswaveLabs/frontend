import { Button } from '@workspace/ui/button';
import { ArrowUpRightIcon } from 'lucide-react';
import Link from 'next/link';
import { config } from '@/lib/config';

const googlePlayUrl = 'https://play.google.com/store/apps/details?id=com.develite.senswave';

function ClosingCtaSection() {
  return (
    <section className="py-20 sm:py-24">
      <div className="grid gap-8 rounded-2xl border bg-surface-raised p-8 shadow-none sm:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Ready to bring your device online?
          </h2>
          <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
            Start in the Android app, or sign in to continue working from the web.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            nativeButton={false}
            render={
              <a
                href={googlePlayUrl}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            Get the Android app
            <ArrowUpRightIcon
              aria-hidden="true"
              data-icon="inline-end"
            />
            <span className="sr-only"> (opens in a new tab)</span>
          </Button>
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href={`${config.webAppUrl}/sign-in`} />}
          >
            Open Web App
          </Button>
        </div>
      </div>
    </section>
  );
}

export default ClosingCtaSection;
