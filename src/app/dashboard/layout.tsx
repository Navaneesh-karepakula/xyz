'use client';
import { AppSidebar } from '@/components/app-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { useUser } from '@/firebase';
import { redirect } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { OrganizationProvider } from '@/context/organization-context';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();

  // The initial auth check is the only thing that should show a page-wide loader.
  // Once the user state is known (either logged in or not), the component tree becomes stable.
  if (isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    // Redirect is a terminal action for this render path.
    redirect('/login');
    // We still need to return something for type-safety, a loader is fine as it will be replaced by the redirect.
    return (
        <div className="flex h-screen w-full items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      );
  }

  // If the user is authenticated, we render the FULL and STABLE layout structure.
  // The children (pages) are responsible for their own loading/error states
  // based on the data they fetch from the contexts.
  return (
    <OrganizationProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>{children}</SidebarInset>
      </SidebarProvider>
    </OrganizationProvider>
  );
}
