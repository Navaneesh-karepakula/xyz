'use client';
import { AppSidebar } from '@/components/app-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { useUser } from '@/firebase';
import { redirect } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { OrganizationProvider, useOrganization } from '@/context/organization-context';

function DashboardContent({ children }: { children: React.ReactNode }) {
    const { organization, isOrgLoading, error } = useOrganization();

    if (isOrgLoading) {
        return (
          <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        );
    }
    
    if (error) {
      return <div className="flex h-screen w-full items-center justify-center">Error loading organization. Please try again.</div>
    }

    if (!organization) {
        return <div className="flex h-screen w-full items-center justify-center">You are not part of any organization.</div>
    }

    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset>{children}</SidebarInset>
        </SidebarProvider>
    )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    redirect('/login');
  }

  return (
    <OrganizationProvider>
        <DashboardContent>{children}</DashboardContent>
    </OrganizationProvider>
  );
}
