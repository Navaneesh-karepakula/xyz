import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";

interface Organization {
    id: string;
    name: string;
    members: Record<string, 'admin' | 'employee'>;
}

export function useOrganization() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    const orgsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        // This query finds organizations where the user's UID is a key in the 'members' map.
        return query(collection(firestore, 'organizations'), where(`members.${user.uid}`, 'in', ['admin', 'employee']));
    }, [firestore, user]);

    const { data: organizations, isLoading: orgsLoading, error } = useCollection<Organization>(orgsQuery);

    const organization = organizations?.[0]; // Assume user belongs to one org for now

    return {
        organization,
        isOrgLoading: orgsLoading || isUserLoading,
        error
    };
}
