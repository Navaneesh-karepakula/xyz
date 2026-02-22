'use client';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useOrganization } from '@/context/organization-context';
import { AppHeader } from '@/components/app-header';
import { EmployeesTable } from '@/components/employees/employees-table';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from '@/components/ui/card';
import { InviteEmployeeDialog } from '@/components/employees/invite-employee-dialog';

export default function EmployeesPage() {
  const firestore = useFirestore();
  const { organization } = useOrganization();

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore || !organization) return null;
    return collection(firestore, `organizations/${organization.id}/employees`);
  }, [firestore, organization]);
  const { data: employees, isLoading } = useCollection(employeesQuery);

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader title="Employees" />
      <main className="flex-1 space-y-4 p-4 md:p-8">
        <Card>
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle className="font-headline">All Employees</CardTitle>
                    <CardDescription>
                    Invite and manage your team members.
                    </CardDescription>
                </div>
                <InviteEmployeeDialog />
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
