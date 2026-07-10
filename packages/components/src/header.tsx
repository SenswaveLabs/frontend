import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from '@workspace/ui/navigation-menu';
import { Separator } from '@workspace/ui/separator';
import Image from 'next/image';
import Link from 'next/link';
import ThemeToggle from './theme/toggle';

interface HeaderProps {
  links: {
    title: string;
    href: string;
  }[];
}

function Header({ links }: HeaderProps) {
  return (
    <div className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <header className="flex items-center justify-between px-6 py-4 gap-2">
        <Link
          href="/"
          className="flex items-center gap-2 hover:opacity-95 transition-opacity"
        >
          <Image
            src="/logo.png"
            alt="Senswave logo"
            className="h-8 w-8 rounded-sm"
            width={32}
            height={32}
          />
          <h1 className="text-xl font-bold tracking-tight">Senswave</h1>
        </Link>
        <div className="flex items-center gap-6">
          <NavigationMenu>
            <NavigationMenuList>
              {links.map((link) => (
                <NavigationMenuItem key={link.href}>
                  <NavigationMenuLink
                    className={navigationMenuTriggerStyle()}
                    render={<Link href={link.href} />}
                  >
                    {link.title}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
          <ThemeToggle />
        </div>
      </header>
      <Separator />
    </div>
  );
}

export default Header;
