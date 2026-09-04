import { Button } from '@workspace/ui/button';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from '@workspace/ui/navigation-menu';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@workspace/ui/sheet';
import { MenuIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import ThemeToggle from './theme/toggle';

interface HeaderLink {
  title: string;
  href: string;
  newTab?: boolean;
}

interface HeaderProps {
  links: HeaderLink[];
  action?: HeaderLink;
}

function Header({ links, action }: HeaderProps) {
  return (
    <div className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/75">
      <header className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Image
            src="/logo.png"
            alt=""
            className="h-8 w-8 rounded-sm"
            width={32}
            height={32}
          />
          <span className="text-lg font-semibold tracking-tight">Senswave</span>
        </Link>
        <div className="flex items-center gap-2">
          <NavigationMenu className="hidden md:flex">
            <NavigationMenuList>
              {links.map((link) => (
                <NavigationMenuItem key={link.href}>
                  <NavigationMenuLink
                    className={navigationMenuTriggerStyle()}
                    render={
                      <Link
                        href={link.href}
                        target={link.newTab ? '_blank' : undefined}
                        rel={link.newTab ? 'noopener noreferrer' : undefined}
                      />
                    }
                  >
                    {link.title}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
          {action && (
            <Button
              className="hidden md:inline-flex"
              nativeButton={false}
              render={
                <Link
                  href={action.href}
                  target={action.newTab ? '_blank' : undefined}
                  rel={action.newTab ? 'noopener noreferrer' : undefined}
                />
              }
            >
              {action.title}
            </Button>
          )}
          <ThemeToggle />
          {(links.length > 0 || action) && (
            <Sheet>
              <SheetTrigger
                className="md:hidden"
                render={
                  <Button
                    variant="outline"
                    size="icon"
                  />
                }
              >
                <MenuIcon
                  aria-hidden="true"
                  data-icon="inline-start"
                />
                <span className="sr-only">Open navigation</span>
              </SheetTrigger>
              <SheetContent className="w-[min(22rem,calc(100vw-2rem))] overscroll-contain">
                <SheetHeader className="border-b">
                  <SheetTitle>Navigation</SheetTitle>
                  <SheetDescription>Explore Senswave or open the web application.</SheetDescription>
                </SheetHeader>
                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-col gap-1 px-4"
                >
                  {links.map((link) => (
                    <SheetClose
                      key={link.href}
                      nativeButton={false}
                      render={
                        <Link
                          href={link.href}
                          target={link.newTab ? '_blank' : undefined}
                          rel={link.newTab ? 'noopener noreferrer' : undefined}
                          className="rounded-md px-3 py-2.5 font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                        />
                      }
                    >
                      {link.title}
                    </SheetClose>
                  ))}
                </nav>
                {action && (
                  <div className="mt-auto border-t p-4">
                    <SheetClose
                      nativeButton={false}
                      render={
                        <Button
                          className="w-full"
                          nativeButton={false}
                          render={
                            <Link
                              href={action.href}
                              target={action.newTab ? '_blank' : undefined}
                              rel={action.newTab ? 'noopener noreferrer' : undefined}
                            />
                          }
                        />
                      }
                    >
                      {action.title}
                    </SheetClose>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          )}
        </div>
      </header>
    </div>
  );
}

export default Header;
