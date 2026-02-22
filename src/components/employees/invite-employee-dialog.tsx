'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
  } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Copy, Check } from 'lucide-react';
import { useOrganization } from '@/context/organization-context';
import { useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  role: z.string().min(2, { message: 'Role is required.' }),
  department: z.string().min(2, { message: 'Department is required.' }),
});

export function InviteEmployeeDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [invitationLink, setInvitationLink] = useState('');
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();
  const { organization } = useOrganization();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      role: '',
      department: '',
    },
  });

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(invitationLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetDialog = () => {
    form.reset();
    setIsLoading(false);
    setInvitationLink('');
    setCopied(false);
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
        resetDialog();
    }
    setIsOpen(open);
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    if (!firestore || !organization) {
        toast({ variant: 'destructive', title: 'Error', description: 'Cannot create invitation.' });
        setIsLoading(false);
        return;
    }

    try {
        const invitationsCollection = collection(firestore, 'invitations');
        const newInvitation = {
            organizationId: organization.id,
            status: 'pending',
            ...values
        };
        const docRef = await addDocumentNonBlocking(invitationsCollection, newInvitation);
        
        if (docRef) {
            const origin = window.location.origin;
            setInvitationLink(`${origin}/join?token=${docRef.id}`);
        }

        toast({ title: 'Invitation Created', description: "Share the link with the new employee." });
    } catch (error) {
        console.error("Error creating invitation:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not create invitation link.' });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" />
          Invite Employee
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Invite a New Employee</DialogTitle>
          <DialogDescription>
            Fill in the details below to generate an invitation link.
          </DialogDescription>
        </DialogHeader>
        
        {!invitationLink ? (
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl><Input placeholder="Jane Doe" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl><Input placeholder="jane.doe@acme.com" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="role"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Role</FormLabel>
                                <FormControl><Input placeholder="Frontend Engineer" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="department"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Department</FormLabel>
                                <FormControl><Input placeholder="Product" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <DialogFooter>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Create Invitation Link
                        </Button>
                    </DialogFooter>
                </form>
            </Form>
        ) : (
            <div className="py-4 space-y-4">
                <div className='text-center'>
                    <p className='font-semibold'>Invitation Link Created!</p>
                    <p className='text-sm text-muted-foreground'>Send this link to the new employee to join.</p>
                </div>
                <div className="flex items-center space-x-2">
                    <Input id="link" value={invitationLink} readOnly />
                    <Button type="button" size="sm" onClick={handleCopyToClipboard}>
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">Close</Button>
                    </DialogClose>
                </DialogFooter>
            </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
