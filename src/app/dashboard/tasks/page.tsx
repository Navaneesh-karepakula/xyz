'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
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

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'organizations/test-org/tasks');
  }, [firestore]);
  const { data: tasks, isLoading: tasksLoading } = useCollection(tasksQuery);

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'organizations/test-org/employees');
  }, [firestore]);
  const { data: employees, isLoading: employeesLoading } = useCollection<Employee>(employeesQuery);

  const isLoading = tasksLoading || employeesLoading;

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader title="Tasks" />
      <main className="flex-1 space-y-4 p-4 md:p-8">
        <Card>
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle className="font-headline">All Tasks</CardTitle>
                    <CardDescription>
                    Assign, track, and manage all tasks for your workforce.
                    </CardDescription>
                </div>
                <SmartTaskAssignment employees={employees || []} />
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
