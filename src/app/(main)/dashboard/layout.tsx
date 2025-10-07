'use client'

import Link from 'next/link';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Home, List, ShoppingBag, Settings, Car } from 'lucide-react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const menuItems = [
    { href: '/dashboard', label: 'Overview', icon: Home },
    { href: '/dashboard/listings', label: 'My Listings', icon: List },
    { href: '/dashboard/purchases', label: 'My Purchases', icon: ShoppingBag },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

function DashboardSkeleton() {
    return (
        <div className="flex min-h-[calc(100vh-4rem)]">
            <div className="hidden md:block border-r p-4 space-y-4">
                <Skeleton className="h-8 w-40" />
                <div className="space-y-2">
                    {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
                </div>
            </div>
            <div className="p-4 sm:p-6 lg:p-8 flex-1">
                 <Skeleton className="h-10 w-64 mb-6" />
                 <Skeleton className="h-40 w-full" />
            </div>
        </div>
    )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/auth?redirect=/dashboard');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return <DashboardSkeleton />;
  }
  
  return (
    <SidebarProvider>
      <div className="flex min-h-[calc(100vh-4rem)]">
        <Sidebar>
          <SidebarHeader className="p-4">
             <Link href="/cars" className="flex items-center gap-2">
                <Car className="h-6 w-6 text-primary" />
                <span className="font-bold text-lg group-data-[collapsible=icon]:hidden">BargainWheels</span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                    <Link href={item.href} className='w-full'>
                        <SidebarMenuButton tooltip={item.label}>
                            <item.icon />
                            <span>{item.label}</span>
                        </SidebarMenuButton>
                    </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
            <div className="p-4 sm:p-6 lg:p-8">
                {children}
            </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

    