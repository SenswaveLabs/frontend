'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@workspace/ui/sidebar';
import { Skeleton } from '@workspace/ui/skeleton';
import { Cpu, Database, Home, LayoutDashboard, LogOut, RotateCcw, Settings } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { getHomeIconComponent } from '@/components/ui/icon-picker';
import { useLogout } from '@/hooks/api/use-auth';
import { SidebarUserProfile } from './sidebar-user-profile';

const menuItems = [
  {
    title: 'Dashboard',
    url: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'Devices',
    url: '/devices',
    icon: Cpu,
  },
  {
    title: 'Homes',
    url: '/homes',
    icon: Home,
  },
  {
    title: 'Data Sources',
    url: '/data-sources',
    icon: Database,
  },
  {
    title: 'Settings',
    url: '/settings',
    icon: Settings,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { logout } = useLogout();
  const { currentHome, isInitializing, error, initializeCurrentHome } = useCurrentHome();

  const CurrentHomeIcon = getHomeIconComponent(currentHome?.icon);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex flex-row h-14 px-4 py-0 transition-all duration-200 ease-linear group-data-[collapsible=icon]:px-2 overflow-hidden">
        <Link
          href="/"
          className="flex items-center gap-3 transition-all duration-200 ease-linear group-data-[collapsible=icon]:gap-0"
        >
          <Image
            src="/logo.png"
            alt="Senswave logo"
            className="size-8 rounded-sm"
            width={32}
            height={32}
          />
          <div className="transition-all duration-200 ease-linear max-w-40 overflow-hidden whitespace-nowrap group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:opacity-0">
            <span className="font-semibold text-sm tracking-tight text-sidebar-foreground">Senswave</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Current Home</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                {isInitializing ? (
                  <div className="flex items-center gap-2 px-2 py-1.5 w-full">
                    <Skeleton className="size-4 shrink-0 rounded" />
                    <Skeleton className="h-4 w-28 group-data-[collapsible=icon]:hidden" />
                  </div>
                ) : error ? (
                  <SidebarMenuButton
                    onClick={() => initializeCurrentHome()}
                    tooltip="Retry loading current home"
                    className="text-destructive hover:text-destructive"
                  >
                    <RotateCcw data-icon="inline-start" />
                    <span>Retry selection</span>
                  </SidebarMenuButton>
                ) : currentHome ? (
                  <SidebarMenuButton
                    tooltip={`Current Home: ${currentHome.name}`}
                    render={<Link href={`/homes/${currentHome.id}`} />}
                  >
                    <CurrentHomeIcon data-icon="inline-start" />
                    <span className="truncate">{currentHome.name}</span>
                  </SidebarMenuButton>
                ) : (
                  <SidebarMenuButton
                    tooltip="Select a home"
                    render={<Link href="/homes" />}
                  >
                    <Home data-icon="inline-start" />
                    <span>Select a home</span>
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      render={<Link href={item.url} />}
                    >
                      <item.icon data-icon="inline-start" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-3 transition-all duration-200 ease-linear group-data-[collapsible=icon]:px-2 overflow-hidden">
        <div className="flex flex-col gap-2 w-full">
          <SidebarUserProfile />
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={logout}>
                <LogOut data-icon="inline-start" />
                <span>Log out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
