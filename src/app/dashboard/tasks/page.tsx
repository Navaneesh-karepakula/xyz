import { getEmployees, getTasks } from '@/lib/data';
import { AppHeader } from '@/components/app-header';
import { TasksTable } from '@/components/tasks/tasks-table';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { SmartTaskAssignment } from '@/components/tasks/smart-task-assignment';

export default async function TasksPage() {
  const tasks = await getTasks();
  const employees = await getEmployees();
  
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
                <SmartTaskAssignment />
            </CardHeader>
        </Card>
        <TasksTable tasks={tasks} employees={employees} />
      </main>
    </div>
  );
}
