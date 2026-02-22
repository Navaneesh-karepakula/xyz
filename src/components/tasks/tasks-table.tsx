'use client';

import type { Employee, Task, TaskStatus } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useTransition } from 'react';
import { updateTaskStatus } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

interface TasksTableProps {
  tasks: Task[];
  employees: Employee[];
}

const statusVariant: Record<Task['status'], 'default' | 'secondary' | 'outline'> = {
  'Completed': 'default',
  'In Progress': 'secondary',
  'Assigned': 'outline',
};

const difficultyColor: Record<Task['difficulty'], string> = {
  'Low': 'bg-green-500',
  'Medium': 'bg-yellow-500',
  'High': 'bg-red-500',
};

const urgencyColor: Record<Task['urgency'], string> = {
  'Low': 'bg-blue-500',
  'Medium': 'bg-orange-500',
  'High': 'bg-purple-500',
};

export function TasksTable({ tasks, employees }: TasksTableProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    startTransition(async () => {
      const result = await updateTaskStatus(taskId, status);
      if (result.success) {
        toast({
          title: "Status Updated",
          description: `Task ${taskId} moved to "${status}".`,
        });
        // In a real app, you'd re-fetch or optimistically update the UI.
        // For this demo, we rely on a full page reload if needed.
      } else {
        toast({
          variant: "destructive",
          title: "Update Failed",
          description: "Could not update task status.",
        });
      }
    });
  };

  const getEmployee = (id?: string) => employees.find((e) => e.id === id);

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Task</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Assigned To</TableHead>
              <TableHead className="hidden lg:table-cell">Urgency</TableHead>
              <TableHead className="hidden lg:table-cell">Difficulty</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => {
              const employee = getEmployee(task.employeeId);
              return (
                <TableRow key={task.taskId} className={isPending ? 'opacity-50' : ''}>
                  <TableCell>
                    <div className="font-medium">{task.title}</div>
                    <div className="text-sm text-muted-foreground">{task.taskId}</div>
                  </TableCell>
                  <TableCell>
                    <Select
                      defaultValue={task.status}
                      onValueChange={(value: TaskStatus) => handleStatusChange(task.taskId, value)}
                      disabled={isPending}
                    >
                      <SelectTrigger className="w-36">
                         <SelectValue>
                           <Badge variant={statusVariant[task.status]}>{task.status}</Badge>
                         </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Assigned">Assigned</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {employee ? (
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={employee.avatarUrl} alt={employee.name} data-ai-hint="person face" />
                          <AvatarFallback>
                            {employee.name.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        {employee.name}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <div className="flex items-center gap-2">
                      <span className={cn('h-2 w-2 rounded-full', urgencyColor[task.urgency])}></span>
                      {task.urgency}
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <div className="flex items-center gap-2">
                      <span className={cn('h-2 w-2 rounded-full', difficultyColor[task.difficulty])}></span>
                      {task.difficulty}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
