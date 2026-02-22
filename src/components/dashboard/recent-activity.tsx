import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Employee, Task } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { formatDistanceToNow } from 'date-fns';

interface RecentActivityProps {
  tasks: Task[];
  employees: Employee[];
}

export function RecentActivity({ tasks, employees }: RecentActivityProps) {
    const recentTasks = [...tasks]
        .sort((a, b) => new Date(b.assignmentDate).getTime() - new Date(a.assignmentDate).getTime())
        .slice(0, 5);

    const getActivityText = (task: Task) => {
        const employee = employees.find(e => e.id === task.employeeId);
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
        return employee?.avatarUrl || PlaceHolderImages[0].imageUrl;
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
            <div key={task.taskId} className="flex items-start gap-4">
              <Avatar className="h-9 w-9">
                <AvatarImage src={getEmployeeAvatar(task.employeeId)} alt="Avatar" data-ai-hint="person face" />
                <AvatarFallback>
                  {employees.find(e => e.id === task.employeeId)?.name.substring(0, 2).toUpperCase() || 'UA'}
                </AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm text-foreground">
                  {getActivityText(task)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(task.assignmentDate), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
