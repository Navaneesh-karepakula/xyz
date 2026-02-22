import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";

interface UserProfile {
    organizationId?: string;
    organizationRole?: 'admin' | 'employee';
    name: string;
    email: string;
    uid: string;
}

interface Organization {
    id: string;
    name: string;
    members: Record<string, 'admin' | 'employee'>;
}

export function useOrganization() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    // 1. Create a memoized reference to the user's profile document.
    const userProfileRef = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    // 2. Fetch the user's profile document.
    const { data: userProfile, isLoading: isUserProfileLoading, error: userProfileError } = useDoc<UserProfile>(userProfileRef);

    // 3. Get the organizationId from the user's profile.
    const organizationId = userProfile?.organizationId;

    // 4. Create a memoized reference to the organization document using the ID from the profile.
    const orgRef = useMemoFirebase(() => {
        if (!firestore || !organizationId) return null;
        return doc(firestore, 'organizations', organizationId);
    }, [firestore, organizationId]);

    // 5. Fetch the organization document.
    const { data: organization, isLoading: isOrgDocLoading, error: orgError } = useDoc<Organization>(orgRef);

    // If the user has an organizationId but the org doc hasn't loaded yet, we treat the org as undefined temporarily.
    const finalOrganization = organizationId && organization ? organization : undefined;

    return {
        organization: finalOrganization,
        isOrgLoading: isUserLoading || isUserProfileLoading || (!!organizationId && isOrgDocLoading),
        error: userProfileError || orgError,
    };
}
