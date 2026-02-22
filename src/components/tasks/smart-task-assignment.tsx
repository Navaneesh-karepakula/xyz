'use client';

import { useState, useTransition } from 'react';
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
import { getSmartTaskRecommendation } from '@/lib/actions';
import { Loader2, Wand2, UserCheck, Send } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Card, CardContent } from '../ui/card';
import { useToast } from '@/hooks/use-toast';
import type { Employee } from '@/lib/types';
import { addDocumentNonBlocking, useFirestore, useUser } from '@/firebase';
import { useOrganization } from '@/context/organization-context';
import { collection, serverTimestamp } from 'firebase/firestore';

type Urgency = 'low' | 'medium' | 'high';

export function SmartTaskAssignment({ employees }: { employees: (Employee & { id: string })[]}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [recommendation, setRecommendation] = useState<Awaited<ReturnType<typeof getSmartTaskRecommendation>>>(null);
  
  const [taskDescription, setTaskDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [urgency, setUrgency] = useState<Urgency>('medium');

  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const { organization } = useOrganization();

  const handleRecommend = () => {
    if (!taskDescription || !requiredSkills) {
        toast({
            variant: 'destructive',
            title: 'Missing Information',
            description: 'Please provide a task description and required skills.',
        });
      return;
    }

    startTransition(async () => {
      const skillsArray = requiredSkills.split(',').map(s => s.trim()).filter(Boolean);
      const result = await getSmartTaskRecommendation(taskDescription, skillsArray, urgency, employees);
      setRecommendation(result);
    });
  };

  const handleAssignTask = () => {
    if (!recommendation?.recommendedEmployee || !firestore || !user || !organization) {
        toast({ variant: 'destructive', title: 'Error', description: 'Cannot assign task. Missing information.' });
        return;
    }

    const tasksCollection = collection(firestore, `organizations/${organization.id}/tasks`);
    const newTask = {
        organizationId: organization.id,
        title: taskDescription,
        description: `Skills required: ${requiredSkills}`,
        assignedToEmployeeId: recommendation.recommendedEmployee.id,
        assignedToEmployeeFirebaseUid: recommendation.recommendedEmployee.employeeFirebaseUid,
        assignedByEmployeeId: user.uid,
        status: 'Assigned',
        priority: urgency.charAt(0).toUpperCase() + urgency.slice(1),
        difficulty: 'Medium', // AI doesn't provide this, so using a default
        urgency: urgency.charAt(0).toUpperCase() + urgency.slice(1),
        assignedAt: serverTimestamp(),
        orgMembers: organization.members,
    };

    addDocumentNonBlocking(tasksCollection, newTask);

    toast({ title: "Task Assigned!", description: `Assigned to ${recommendation.recommendedEmployee?.name}`});
    handleOpenChange(false);
  }

  const resetForm = () => {
    setTaskDescription('');
    setRequiredSkills('');
    setUrgency('medium');
    setRecommendation(null);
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
          <Wand2 className="mr-2 h-4 w-4" />
          Assign with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Smart Task Assignment</DialogTitle>
          <DialogDescription>
            Let AI recommend the best person for the job. Describe the task below.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="description">Task Description</Label>
            <Textarea 
                id="description" 
                placeholder="e.g., 'Develop a new responsive homepage design'"
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="skills">Required Skills (comma-separated)</Label>
            <Input 
                id="skills" 
                placeholder="e.g., 'React, TypeScript, Figma'"
                value={requiredSkills}
                onChange={(e) => setRequiredSkills(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="urgency">Urgency</Label>
            <Select value={urgency} onValueChange={(value: Urgency) => setUrgency(value)}>
              <SelectTrigger id="urgency">
                <SelectValue placeholder="Select urgency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isPending && (
            <div className='flex items-center justify-center p-6'>
                <Loader2 className='h-8 w-8 animate-spin text-primary' />
                <span className='ml-2'>Finding the best fit...</span>
            </div>
        )}
        
        {recommendation?.recommendedEmployee && (
            <div>
                <h4 className='text-sm font-semibold mb-2 flex items-center'><UserCheck className='h-4 w-4 mr-2 text-green-500' /> AI Recommendation</h4>
                <Card>
                    <CardContent className="p-4 flex items-center justify-between">
                        <div className='flex items-center gap-3'>
                            <Avatar>
                                <AvatarImage src={recommendation.recommendedEmployee.avatarUrl} data-ai-hint="person face" />
                                <AvatarFallback>{recommendation.recommendedEmployee.name.substring(0,2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className='font-semibold'>{recommendation.recommendedEmployee.name}</p>
                                <p className='text-xs text-muted-foreground'>{recommendation.reasoning}</p>
                            </div>
                        </div>
                        <Button size="sm" onClick={handleAssignTask}>
                            <Send className='h-4 w-4 mr-2'/> Assign
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )}

        <DialogFooter>
          {!recommendation && (
            <Button onClick={handleRecommend} disabled={isPending} className='w-full'>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Wand2 className="mr-2 h-4 w-4" />
                  Get Recommendation
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
