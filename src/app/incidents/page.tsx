
"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from '@/components/header';
import { IncidentCard } from '@/components/dashboard/incident-card';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import { getNewIncident } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import type { Incident, AutomationStatus } from '@/lib/types';
import { IncidentDetailsModal } from '@/components/dashboard/incident-details-modal';

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const { toast } = useToast();
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  useEffect(() => {
    // Fetch initial incidents
    const fetchInitialIncidents = async () => {
        const initial = await Promise.all([getNewIncident(), getNewIncident(), getNewIncident(), getNewIncident(), getNewIncident()]);
        // Add some delay to timestamps to make them different
        initial.forEach((inc, i) => {
            inc.timestamp = new Date(Date.now() - i * 300000).toISOString();
        });
        setIncidents(initial);
    };
    fetchInitialIncidents();
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      const newIncident = await getNewIncident();
      setIncidents((prev) => [newIncident, ...prev]);
      toast({
        title: "New Incident Detected",
        description: `Incident ${newIncident.incident_id} for service ${newIncident.service}.`,
      });
    }, 30000); // New incident every 30 seconds

    return () => clearInterval(interval);
  }, [toast]);

  const sortedIncidents = useMemo(() => {
    return [...incidents].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [incidents]);
  
  const handleCardClick = (incident: Incident) => {
    setSelectedIncident(incident);
  };

  const handleModalClose = () => {
    setSelectedIncident(null);
  };
  
  const onIncidentUpdate = useCallback((updatedIncident: Incident) => {
    setIncidents(prevIncidents => 
      prevIncidents.map(inc => 
        inc.incident_id === updatedIncident.incident_id ? updatedIncident : inc
      )
    );
     if (selectedIncident && selectedIncident.incident_id === updatedIncident.incident_id) {
      setSelectedIncident(updatedIncident);
    }
  }, [selectedIncident]);


  return (
    <div className="flex min-h-screen w-full">
      <AppSidebar />
      <SidebarInset>
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 bg-muted/40">
           <div className="flex items-center justify-between">
             <h1 className="text-2xl font-bold">Incident Management</h1>
             {/* Add filtering/sorting controls here later */}
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedIncidents.map(incident => (
                <IncidentCard key={incident.incident_id} incident={incident} onCardClick={handleCardClick} />
              ))}
           </div>
        </main>
        {selectedIncident && (
            <IncidentDetailsModal 
                incident={selectedIncident} 
                isOpen={!!selectedIncident}
                onClose={handleModalClose}
                onIncidentUpdate={onIncidentUpdate}
            />
        )}
      </SidebarInset>
    </div>
  );
}
