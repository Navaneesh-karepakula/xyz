import { getEmployees, getTasks } from '@/lib/data';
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

export default async function DashboardPage() {
  const employees = await getEmployees();
  const tasks = await getTasks();

  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.tasks.some(t => t.status !== 'Completed')).length;
  const assignedTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.status === 'Completed').length;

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
            <TasksOverviewChart tasks={tasks} />
          </div>
          <div className="lg:col-span-3">
            <RecentActivity tasks={tasks} employees={employees} />
          </div>
        </div>
      </main>
    </div>
  );
}
