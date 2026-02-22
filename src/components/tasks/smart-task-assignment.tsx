'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2, PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Employee } from '@/lib/types';
import { addDocumentNonBlocking, useFirestore, useUser } from '@/firebase';
import { useOrganization } from '@/context/organization-context';
import { collection, serverTimestamp } from 'firebase/firestore';

// Note: This component was repurposed from SmartTaskAssignment to a manual AddTaskDialog
export function SmartTaskAssignment({ employees }: { employees: (Employee & { id: string })[]}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');

  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const { organization } = useOrganization();

  const handleAddTask = () => {
    if (!title || !description || !assignedTo || !firestore || !user || !organization) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please fill out all fields.' });
        return;
    }
    setIsLoading(true);

    const selectedEmployee = employees.find(e => e.id === assignedTo);
    if (!selectedEmployee) {
        toast({ variant: 'destructive', title: 'Error', description: 'Selected employee not found.' });
        setIsLoading(false);
        return;
    }

    const tasksCollection = collection(firestore, `organizations/${organization.id}/tasks`);
    const newTask = {
        organizationId: organization.id,
        title: title,
        description: description,
        assignedToEmployeeId: selectedEmployee.id,
        assignedToEmployeeFirebaseUid: selectedEmployee.employeeFirebaseUid,
        assignedByEmployeeId: user.uid,
        status: 'Assigned' as 'Assigned',
        assignmentDate: serverTimestamp(),
        orgMembers: organization.members,
    };

    addDocumentNonBlocking(tasksCollection, newTask)
      .then(() => {
        toast({ title: "Task Added!", description: `Task "${title}" assigned to ${selectedEmployee.name}`});
        handleOpenChange(false);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setAssignedTo('');
    setIsLoading(false);
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
        resetForm();
    }
    setIsOpen(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Task
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Add New Task</DialogTitle>
          <DialogDescription>
            Fill in the details below to create and assign a new task.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Task Title</Label>
            <Input 
                id="title" 
                placeholder="e.g., 'Develop a new responsive homepage'"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Task Description</Label>
            <Textarea 
                id="description" 
                placeholder="Detailed description of the task requirements."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="employee">Assign To</Label>
            <Select value={assignedTo} onValueChange={setAssignedTo}>
              <SelectTrigger id="employee">
                <SelectValue placeholder="Select an employee" />
              </SelectTrigger>
              <SelectContent>
                {employees.map(employee => (
                    <SelectItem key={employee.id} value={employee.id}>{employee.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
            <Button onClick={handleAddTask} disabled={isLoading} className='w-full'>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Task
                </>
              )}
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
