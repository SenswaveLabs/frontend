import Image from 'next/image';
import Link from 'next/link';

function Footer() {
  return (
    <footer className="w-full border-t bg-surface-raised">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {/* Logo and Brand */}
          <div className="flex flex-col gap-4">
            <Link
              href="/"
              className="flex items-center gap-2 hover:opacity-90 transition-opacity w-fit rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Image
                src="/logo.png"
                alt=""
                className="h-8 w-8 rounded-sm"
                width={32}
                height={32}
              />
              <span className="text-xl font-bold tracking-tight text-foreground">Senswave</span>
            </Link>
            <p className="max-w-52 text-sm leading-relaxed text-muted-foreground">
              Build, connect, and control DIY smart-home devices.
            </p>
          </div>

          {/* Column 1: Website */}
          <div className="flex flex-col gap-3">
            <h3 className="font-semibold text-sm text-foreground">Website</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/legal/privacy"
                  className="hover:text-foreground transition-colors duration-200 rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/cookies"
                  className="hover:text-foreground transition-colors duration-200 rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cookies Settings
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="hover:text-foreground transition-colors duration-200 rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Mobile App */}
          <div className="flex flex-col gap-3">
            <h3 className="font-semibold text-sm text-foreground">Mobile App</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <a
                  href="https://play.google.com/store/apps/details?id=com.develite.senswave"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground transition-colors duration-200 rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Google Play Store
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <Link
                  href="/legal/app/terms"
                  className="hover:text-foreground transition-colors duration-200 rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/app/privacy"
                  className="hover:text-foreground transition-colors duration-200 rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Others */}
          <div className="flex flex-col gap-3">
            <h3 className="font-semibold text-sm text-foreground">Others</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <a
                  href="https://github.com/SenswaveLabs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground transition-colors duration-200 rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  GitHub
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 md:mt-16 pt-8 border-t border-border/20 flex items-center justify-center">
          <p className="text-xs text-muted-foreground text-center">© 2026 Senswave. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
