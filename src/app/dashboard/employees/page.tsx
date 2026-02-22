'use client';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useOrganization } from '@/context/organization-context';
import { AppHeader } from '@/components/app-header';
import { EmployeesTable } from '@/components/employees/employees-table';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from '@/components/ui/card';
import { AddEmployeeDialog } from '@/components/employees/add-employee-dialog';
import type { Employee } from '@/lib/types';
import { redirect } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function EmployeesPage() {
  const firestore = useFirestore();
  const { organization, userProfile, isOrgLoading } = useOrganization();

  if (isOrgLoading) {
    return (
        <div className="flex h-full w-full flex-1 items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    );
  }

  if (userProfile && userProfile.organizationRole !== 'admin') {
    redirect('/dashboard');
  }

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore || !organization) return null;
    return collection(firestore, `organizations/${organization.id}/employees`);
  }, [firestore, organization]);
  const { data: employees, isLoading } = useCollection<Employee>(employeesQuery);

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader title="Employees" />
      <main className="flex-1 space-y-4 p-4 md:p-8">
        <Card>
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle className="font-headline">All Employees</CardTitle>
                    <CardDescription>
                    Add and manage your team members.
                    </CardDescription>
                </div>
                <AddEmployeeDialog />
            </CardHeader>
        </Card>
        {isLoading ? (
            <Card>
                <CardContent className="p-6">
                    <Skeleton className="h-96 w-full" />
                </CardContent>
            </Card>
        ) : (
            <EmployeesTable employees={employees || []} />
        )}
      </main>
    </div>
  );
}
