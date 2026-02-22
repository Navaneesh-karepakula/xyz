import type { Task } from '@/lib/types';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface EmployeeTasksListProps {
  tasks: Task[];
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
}

const urgencyColor: Record<Task['urgency'], string> = {
    'Low': 'bg-blue-500',
    'Medium': 'bg-orange-500',
    'High': 'bg-purple-500',
}

export function EmployeeTasksList({ tasks }: EmployeeTasksListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Assigned Tasks</CardTitle>
        <CardDescription>A list of all tasks assigned to this employee.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Task</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Assigned</TableHead>
              <TableHead className="hidden lg:table-cell">Difficulty</TableHead>
              <TableHead className="hidden lg:table-cell">Urgency</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => (
              <TableRow key={task.taskId}>
                <TableCell>
                  <div className="font-medium">{task.title}</div>
                  <div className="text-sm text-muted-foreground">{task.taskId}</div>
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariant[task.status]}>{task.status}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">{format(new Date(task.assignmentDate), 'MMM d, yyyy')}</TableCell>
                <TableCell className="hidden lg:table-cell">
                    <div className='flex items-center gap-2'>
                        <span className={cn('h-2 w-2 rounded-full', difficultyColor[task.difficulty])}></span>
                        {task.difficulty}
                    </div>
                </TableCell>
                 <TableCell className="hidden lg:table-cell">
                    <div className='flex items-center gap-2'>
                        <span className={cn('h-2 w-2 rounded-full', urgencyColor[task.urgency])}></span>
                        {task.urgency}
                    </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
