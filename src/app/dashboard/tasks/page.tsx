'use client';

import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { useOrganization } from '@/context/organization-context';
import { AppHeader } from '@/components/app-header';
import { TasksTable } from '@/components/tasks/tasks-table';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { SmartTaskAssignment } from '@/components/tasks/smart-task-assignment';
import { Skeleton } from '@/components/ui/skeleton';
import type { Employee } from '@/lib/types';

export default function TasksPage() {
  const firestore = useFirestore();
  const { organization, userProfile } = useOrganization();
  const { user } = useUser();

  const isAdmin = userProfile?.organizationRole === 'admin';

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !organization || !user) return null;
    const tasksCollectionRef = collection(firestore, `organizations/${organization.id}/tasks`);
    
    if (!isAdmin) {
        return query(tasksCollectionRef, where('assignedToEmployeeFirebaseUid', '==', user.uid));
    }
    
    return tasksCollectionRef;
  }, [firestore, organization, user, isAdmin]);
  const { data: tasks, isLoading: tasksLoading } = useCollection(tasksQuery);

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore || !organization) return null;
    return collection(firestore, `organizations/${organization.id}/employees`);
  }, [firestore, organization]);
  const { data: employees, isLoading: employeesLoading } = useCollection<Employee>(employeesQuery);

  const isLoading = tasksLoading || (isAdmin && employeesLoading);

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader title="Tasks" />
      <main className="flex-1 space-y-4 p-4 md:p-8">
        <Card>
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle className="font-headline">{isAdmin ? "All Tasks" : "My Tasks"}</CardTitle>
                    <CardDescription>
                    {isAdmin ? "Assign, track, and manage all tasks for your workforce." : "A list of tasks assigned to you."}
                    </CardDescription>
                </div>
                {isAdmin && <SmartTaskAssignment employees={employees || []} />}
            </CardHeader>
        </Card>
        {isLoading ? (
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-96 w-full" />
            </CardContent>
          </Card>
        ) : (
          <TasksTable tasks={tasks || []} employees={employees || []} />
        )}
      </main>
    </div>
  );
}
