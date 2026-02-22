'use client';
import { notFound, useParams } from 'next/navigation';
import { AppHeader } from '@/components/app-header';
import { EmployeeProfileCard } from '@/components/employees/employee-profile-card';
import { EmployeeTasksList } from '@/components/employees/employee-tasks-list';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useOrganization } from '@/context/organization-context';
import { doc, collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import type { Employee, Task } from '@/lib/types';

export default function EmployeeDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const firestore = useFirestore();
  const { organization } = useOrganization();

  const employeeRef = useMemoFirebase(() => {
    if (!firestore || !organization) return null;
    return doc(firestore, `organizations/${organization.id}/employees/${id}`);
  }, [firestore, organization, id]);
  const { data: employee, isLoading: employeeLoading } = useDoc<Employee>(employeeRef);

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !organization || !employee) return null;
    // Query tasks using the employee's Firebase Auth UID for consistency with security rules
    return query(collection(firestore, `organizations/${organization.id}/tasks`), where('assignedToEmployeeFirebaseUid', '==', employee.employeeFirebaseUid));
  }, [firestore, organization, employee]);
  const { data: tasks, isLoading: tasksLoading } = useCollection<Task>(tasksQuery);

  if (employeeLoading) {
      return (
          <div className="flex flex-1 flex-col">
            <AppHeader title="Employee Profile" />
            <main className="flex-1 space-y-4 p-4 md:p-8">
                <Skeleton className="h-screen w-full" />
            </main>
          </div>
      )
  }

  if (!employee) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader title="Employee Profile" />
      <main className="flex-1 space-y-4 p-4 md:p-8">
        <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-4 lg:col-span-3 space-y-4">
                <EmployeeProfileCard employee={employee} />
            </div>
            <div className="md:col-span-8 lg:col-span-9 space-y-4">
                <EmployeeTasksList tasks={tasks || []} />
            </div>
        </div>
      </main>
    </div>
  );
}
