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
import { useToast } from '@/hooks/use-toast';
import { Loader2, UserPlus, Search, AlertCircle } from 'lucide-react';
import { useOrganization } from '@/context/organization-context';
import { useFirestore } from '@/firebase';
import { collection, query, where, getDocs, doc, writeBatch } from 'firebase/firestore';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Label } from '../ui/label';

interface FoundUser {
    uid: string;
    email: string;
    name: string;
}

export function AddEmployeeDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [email, setEmail] = useState('');
  const [foundUser, setFoundUser] = useState<FoundUser | null>(null);
  const [notFound, setNotFound] = useState(false);

  const { toast } = useToast();
  const firestore = useFirestore();
  const { organization } = useOrganization();

  const resetDialog = () => {
    setEmail('');
    setFoundUser(null);
    setIsLoading(false);
    setIsSearching(false);
    setNotFound(false);
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
        resetDialog();
    }
    setIsOpen(open);
  }

  const handleSearch = async () => {
    if (!email || !firestore) return;
    setIsSearching(true);
    setNotFound(false);
    setFoundUser(null);

    const usersRef = collection(firestore, 'users');
    const q = query(usersRef, where('email', '==', email));
    
    try {
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
            setNotFound(true);
        } else {
            const userDoc = querySnapshot.docs[0];
            setFoundUser(userDoc.data() as FoundUser);
        }
    } catch(e) {
        console.error(e);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not perform search.'})
    } finally {
        setIsSearching(false);
    }
  }

  const handleAddEmployee = async () => {
    if (!foundUser || !firestore || !organization) return;
    setIsLoading(true);

    const batch = writeBatch(firestore);

    // 1. Update organization members map
    const orgRef = doc(firestore, 'organizations', organization.id);
    batch.update(orgRef, {
        [`members.${foundUser.uid}`]: 'employee'
    });

    // Construct the new orgMembers map for denormalization
    const newOrgMembers = {
        ...organization.members,
        [foundUser.uid]: 'employee'
    };

    // 2. Create new employee document in subcollection
    const employeeRef = doc(collection(firestore, `organizations/${organization.id}/employees`));
    batch.set(employeeRef, {
        id: employeeRef.id,
        organizationId: organization.id,
        employeeFirebaseUid: foundUser.uid,
        name: foundUser.name,
        email: foundUser.email,
        role: 'New Employee', // Default role
        department: 'Unassigned', // Default department
        avatarUrl: `https://picsum.photos/seed/${foundUser.uid}/400/400`,
        skills: [],
        availability: true,
        pastPerformanceScore: 75,
        orgMembers: newOrgMembers, // Denormalize for security rules
    });

    // 3. Update user's profile in root /users collection
    const userRef = doc(firestore, 'users', foundUser.uid);
    batch.update(userRef, {
        organizationId: organization.id,
        organizationRole: 'employee'
    });

    try {
        await batch.commit();
        toast({ title: 'Employee Added!', description: `${foundUser.name} has been added to your organization.` });
        handleOpenChange(false);
    } catch (error) {
        console.error("Error adding employee:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not add employee.' });
    } finally {
        setIsLoading(false);
    }
  }


  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" />
          Add Employee
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Add an Employee</DialogTitle>
          <DialogDescription>
            Enter an employee's email to find their account and add them to your organization.
          </DialogDescription>
        </DialogHeader>
        
        <div className='py-4 space-y-4'>
            <div className="space-y-2">
                <Label htmlFor="email-search">Employee Email</Label>
                <div className="flex items-center space-x-2">
                    <Input id="email-search" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane.doe@email.com" />
                    <Button type="button" size="icon" onClick={handleSearch} disabled={isSearching}>
                        {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    </Button>
                </div>
            </div>

            {foundUser && (
                <div className='space-y-4'>
                    <p className='text-sm font-medium'>User found:</p>
                    <div className='flex items-center gap-3 rounded-md border p-3'>
                        <Avatar>
                            <AvatarImage src={`https://picsum.photos/seed/${foundUser.uid}/200/200`} data-ai-hint="person face" />
                            <AvatarFallback>{foundUser.name.substring(0,2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className='font-semibold'>{foundUser.name}</p>
                            <p className='text-sm text-muted-foreground'>{foundUser.email}</p>
                        </div>
                    </div>
                </div>
            )}

            {notFound && (
                 <div className='flex items-center gap-3 rounded-md border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-800'>
                    <AlertCircle className="h-5 w-5" />
                    <div>
                        <p className='font-semibold'>User not found.</p>
                        <p>Please ask them to sign up for a Rize account first.</p>
                    </div>
                </div>
            )}
        </div>

        <DialogFooter>
            <Button onClick={handleAddEmployee} disabled={!foundUser || isLoading} className='w-full'>
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <UserPlus className="mr-2 h-4 w-4" />
                )}
                Add to Organization
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
