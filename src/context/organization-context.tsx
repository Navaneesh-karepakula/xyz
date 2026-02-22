'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useOrganization as useOrganizationData } from '@/hooks/use-organization';

interface Organization {
    id: string;
    name: string;
    members: Record<string, 'admin' | 'employee'>;
}

interface OrganizationContextType {
    organization: Organization | undefined;
    isOrgLoading: boolean;
    error: Error | null;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

export function OrganizationProvider({ children }: { children: ReactNode }) {
    const { organization, isOrgLoading, error } = useOrganizationData();

    return (
        <OrganizationContext.Provider value={{ organization, isOrgLoading, error }}>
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
