'use client';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useOrganization } from '@/context/organization-context';

import { AppHeader } from '@/components/app-header';
import { StatCard } from '@/components/dashboard/stat-card';
import {
  Users,
  ClipboardList,
  ClipboardCheck,
  Activity,
} from 'lucide-react';
import { TasksOverviewChart } from '@/components/dashboard/tasks-overview-chart';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const firestore = useFirestore();
  const { organization } = useOrganization();

  const employeesQuery = useMemoFirebase(() => {
    if (!firestore || !organization) return null;
    return collection(firestore, `organizations/${organization.id}/employees`);
  }, [firestore, organization]);
  const { data: employees, isLoading: employeesLoading } = useCollection(employeesQuery);

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !organization) return null;
    return collection(firestore, `organizations/${organization.id}/tasks`);
  }, [firestore, organization]);
  const { data: tasks, isLoading: tasksLoading } = useCollection(tasksQuery);

  const isLoading = employeesLoading || tasksLoading;

  const totalEmployees = employees?.length || 0;
  const activeEmployees = employees?.filter(e => tasks?.some(t => t.assignedToEmployeeId === e.id && t.status !== 'Completed')).length || 0;
  const assignedTasks = tasks?.length || 0;
  const completedTasks = tasks?.filter((task) => task.status === 'Completed').length || 0;

  if (isLoading) {
    return (
        <div className="flex flex-1 flex-col">
            <AppHeader title="Dashboard" />
            <main className="flex-1 space-y-4 p-4 md:p-8">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                    <Skeleton className="h-24" />
                </div>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
                    <div className="lg:col-span-4">
                        <Skeleton className="h-80" />
                    </div>
                    <div className="lg:col-span-3">
                        <Skeleton className="h-80" />
                    </div>
                </div>
            </main>
        </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader title="Dashboard" />
      <main className="flex-1 space-y-4 p-4 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Employees"
            value={totalEmployees}
            icon={Users}
          />
          <StatCard
            title="Active Employees"
            value={activeEmployees}
            icon={Activity}
          />
          <StatCard
            title="Assigned Tasks"
            value={assignedTasks}
            icon={ClipboardList}
          />
          <StatCard
            title="Completed Tasks"
            value={completedTasks}
            icon={ClipboardCheck}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
          <div className="lg:col-span-4">
            <TasksOverviewChart tasks={tasks || []} />
          </div>
          <div className="lg:col-span-3">
            <RecentActivity tasks={tasks || []} employees={employees || []} />
          </div>
        </div>
      </main>
    </div>
  );
}
