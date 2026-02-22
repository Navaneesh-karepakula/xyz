'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Briefcase,
  LogOut,
} from 'lucide-react';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { useAuth, useUser } from '@/firebase';
import { useOrganization } from '@/context/organization-context';

const menuItems = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    href: '/dashboard/employees',
    label: 'Employees',
    icon: Users,
    adminOnly: true,
  },
  {
    href: '/dashboard/tasks',
    label: 'Tasks',
    icon: ClipboardList,
  },
];

function RizeLogo() {
  return (
    <div className="flex items-center gap-2">
      <Briefcase className="h-8 w-8 text-primary" />
      <h2 className="font-headline text-xl font-bold text-sidebar-foreground">
        Rize
      </h2>
    </div>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { user } = useUser();
  const { userProfile } = useOrganization();

  const handleSignOut = async () => {
    await auth.signOut();
    router.push('/login');
  };

  const isAdmin = userProfile?.organizationRole === 'admin';

  return (
    <Sidebar>
      <SidebarHeader>
        <RizeLogo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => {
            if (item.adminOnly && !isAdmin) {
              return null;
            }
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={{ children: item.label }}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-2">
         <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
                <AvatarImage src={user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`} alt={user?.displayName || 'User'} data-ai-hint="person face"/>
                <AvatarFallback>{user?.email?.substring(0, 2).toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col overflow-hidden">
                <span className="truncate text-sm font-medium text-sidebar-foreground">{user?.displayName || user?.email}</span>
                <span className="truncate text-xs text-sidebar-foreground/70">{isAdmin ? 'Administrator' : 'Employee'}</span>
            </div>
            <Button variant="ghost" size="icon" className="ml-auto text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent" onClick={handleSignOut}>
                <LogOut className="h-5 w-5" />
            </Button>
         </div>
      </SidebarFooter>
    </Sidebar>
  );
}
