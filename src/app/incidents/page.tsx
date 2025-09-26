
"use client";

import React, { useMemo } from 'react';
import { Header } from '@/components/header';
import { IncidentCard } from '@/components/dashboard/incident-card';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import type { Incident } from '@/lib/types';
import { IncidentDetailsModal } from '@/components/dashboard/incident-details-modal';
import { useIncidents } from '@/context/incidents-context';
import { Separator } from '@/components/ui/separator';

export default function IncidentsPage() {
  const { incidents, selectedIncidentId, setSelectedIncidentId } = useIncidents();
  
  const selectedIncident = useMemo(() => {
    return incidents.find(inc => inc.incident_id === selectedIncidentId) ?? null;
  }, [incidents, selectedIncidentId]);

  const activeIncidents = useMemo(() => {
    // Filter out resolved and under verification incidents and then sort
    return incidents
      .filter(inc => inc.automation_status !== 'Resolved' && inc.automation_status !== 'Under Verification')
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [incidents]);

  const verifyingIncidents = useMemo(() => {
    return incidents
        .filter(inc => inc.automation_status === 'Under Verification')
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [incidents]);
  
  const handleCardClick = (incident: Incident) => {
    setSelectedIncidentId(incident.incident_id);
  };

  const handleModalClose = () => {
    setSelectedIncidentId(null);
  };

  return (
    <div className="flex min-h-screen w-full">
      <AppSidebar />
      <SidebarInset>
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 bg-muted/40">
           <div className="flex items-center justify-between">
             <h1 className="text-2xl font-bold">Active Incidents</h1>
             {/* Add filtering/sorting controls here later */}
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {activeIncidents.map(incident => (
                <IncidentCard key={incident.incident_id} incident={incident} onCardClick={handleCardClick} />
              ))}
           </div>
            {verifyingIncidents.length > 0 && (
                <>
                    <Separator className="my-8" />
                    <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-bold">Under Verification</h1>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {verifyingIncidents.map(incident => (
                            <IncidentCard key={incident.incident_id} incident={incident} onCardClick={handleCardClick} />
                        ))}
                    </div>
                </>
            )}
        </main>
        <IncidentDetailsModal 
            incident={selectedIncident} 
            isOpen={!!selectedIncident}
            onClose={handleModalClose}
        />
      </SidebarInset>
    </div>
  );
}
