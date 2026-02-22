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
import { format } from 'date-fns';

interface EmployeeTasksListProps {
  tasks: Task[];
}

const statusVariant: Record<Task['status'], 'default' | 'secondary' | 'outline'> = {
    'Completed': 'default',
    'In Progress': 'secondary',
    'Assigned': 'outline',
};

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
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => (
              <TableRow key={task.id}>
                <TableCell>
                  <div className="font-medium">{task.title}</div>
                  <div className="text-sm text-muted-foreground">{task.id}</div>
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariant[task.status]}>{task.status}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">{task.assignmentDate ? format(task.assignmentDate.toDate(), 'MMM d, yyyy') : ''}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
