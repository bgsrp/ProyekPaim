'use client';
import Link from 'next/link';
import {
  BarChart3,
  FileText,
  LayoutDashboard,
  Menu,
  Settings,
  LogOut,
  ArrowLeftRight,
} from 'lucide-react';
import { usePathname, redirect } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { PharmaInsightLogo } from '@/components/icons';
import { UserNav } from '@/components/layout/user-nav';
import { useFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { useEffect, useMemo } from 'react';
import type { UserProfile } from '@/lib/types';

const allNavItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dasbor', roles: ['admin', 'manager', 'staff'] },
  { href: '/dashboard/transactions', icon: ArrowLeftRight, label: 'Transaksi', roles: ['admin', 'manager', 'staff'] },
  { href: '/dashboard/forecasting', icon: BarChart3, label: 'Peramalan', roles: ['admin', 'manager'] },
  { href: '/dashboard/reports', icon: FileText, label: 'Laporan', roles: ['admin', 'manager'] },
  { href: '/dashboard/settings', icon: Settings, label: 'Pengaturan', roles: ['admin'] },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { auth, user, userProfile, isUserLoading } = useFirebase();

  useEffect(() => {
    if (!isUserLoading && !user) {
      redirect('/login');
    }
  }, [user, isUserLoading]);

  const navItems = useMemo(() => {
    const userRole = userProfile?.role;
    if (!userRole) return [];
    return allNavItems.filter(item => item.roles.includes(userRole));
  }, [userProfile]);
  
  if (isUserLoading || !user || !userProfile) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Memuat dasbor...</p>
      </div>
    );
  }

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <PharmaInsightLogo className="h-6 w-6" />
            <span className="text-lg font-semibold">PharmaInsight</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href} className="w-full">
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarSeparator />
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleLogout} tooltip="Keluar">
                <LogOut />
                <span>Keluar</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div className="flex min-h-screen w-full flex-col bg-background/90">
          <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-transparent backdrop-blur-sm px-4 md:px-6 z-50">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="md:hidden">
                <Menu />
              </SidebarTrigger>
              <div className="hidden md:block">
                <SidebarTrigger>
                  <Menu />
                </SidebarTrigger>
              </div>
            </div>

            <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
              <div className="ml-auto flex-1 sm:flex-initial">
                {/* Search can go here */}
              </div>
              <UserNav />
            </div>
          </header>
          <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            {children}
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
