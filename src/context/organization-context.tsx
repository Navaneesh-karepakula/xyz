'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useOrganization as useOrganizationData } from '@/hooks/use-organization';
import { Loader2 } from 'lucide-react';

interface Organization {
    id: string;
    name: string;
    members: Record<string, 'admin' | 'employee'>;
}

interface OrganizationContextType {
    organization: Organization | undefined;
    isOrgLoading: boolean;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

export function OrganizationProvider({ children }: { children: ReactNode }) {
    const { organization, isOrgLoading, error } = useOrganizationData();

    if (isOrgLoading) {
        return (
          <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        );
    }
    
    // In a real app, you might want a better UI for this state
    if (error) {
      return <div className="flex h-screen w-full items-center justify-center">Error loading organization. Please try again.</div>
    }

    if (!organization) {
        return <div className="flex h-screen w-full items-center justify-center">You are not part of any organization.</div>
    }

    return (
        <OrganizationContext.Provider value={{ organization, isOrgLoading }}>
            {children}
        </OrganizationContext.Provider>
    );
}

export function useOrganization() {
    const context = useContext(OrganizationContext);
    if (context === undefined) {
        throw new Error('useOrganization must be used within an OrganizationProvider');
    }
    return context;
}
