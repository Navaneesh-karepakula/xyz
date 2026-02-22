import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Employee, Task } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

interface RecentActivityProps {
  tasks: Task[];
  employees: (Employee & { id: string })[];
}

export function RecentActivity({ tasks, employees }: RecentActivityProps) {
    const recentTasks = [...tasks]
        .filter(t => t.assignmentDate)
        .sort((a, b) => b.assignmentDate.toDate().getTime() - a.assignmentDate.toDate().getTime())
        .slice(0, 5);

    const getActivityText = (task: Task) => {
        const employee = employees.find(e => e.id === task.assignedToEmployeeId);
        const employeeName = employee ? employee.name : 'Unassigned';

        switch(task.status) {
            case 'Completed':
                return `${employeeName} completed the task "${task.title}".`;
            case 'In Progress':
                return `${employeeName} started working on "${task.title}".`;
            case 'Assigned':
                return `"${task.title}" was assigned to ${employeeName}.`;
        }
    }
  
    const getEmployeeAvatar = (employeeId?: string) => {
        const employee = employees.find(e => e.id === employeeId);
        return employee?.avatarUrl;
    }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='font-headline'>Recent Activity</CardTitle>
        <CardDescription>
          A log of the most recent task updates across the team.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {recentTasks.map((task) => (
            <div key={task.id} className="flex items-start gap-4">
              <Avatar className="h-9 w-9">
                <AvatarImage src={getEmployeeAvatar(task.assignedToEmployeeId)} alt="Avatar" data-ai-hint="person face" />
                <AvatarFallback>
                  {employees.find(e => e.id === task.assignedToEmployeeId)?.name.substring(0, 2).toUpperCase() || 'UA'}
                </AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm text-foreground">
                  {getActivityText(task)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(task.assignmentDate.toDate(), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
