
"use client";

import React, { useMemo, useState } from 'react';
import { Header } from '@/components/header';
import { IncidentCard } from '@/components/dashboard/incident-card';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import type { Incident, AutomationStatus } from '@/lib/types';
import { IncidentDetailsModal } from '@/components/dashboard/incident-details-modal';
import { useIncidents, IncidentsProvider } from '@/context/incidents-context';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from 'lucide-react';
import { allStatuses } from '@/lib/types';
import withAuth from '@/components/with-auth';
import { LogQuery } from '@/components/incidents/log-query';


function IncidentsPageContent() {
  const { incidents, selectedIncidentId, setSelectedIncidentId } = useIncidents();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<AutomationStatus | 'all'>('all');
  
  const selectedIncident = useMemo(() => {
    return incidents.find(inc => inc.incident_id === selectedIncidentId) ?? null;
  }, [incidents, selectedIncidentId]);

  const filteredIncidents = useMemo(() => {
    return incidents
      .filter(inc => {
        const matchesSearch = searchTerm === '' || inc.incident_id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || inc.automation_status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [incidents, searchTerm, statusFilter]);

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
           <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
             <h1 className="text-2xl font-bold">Incidents</h1>
             <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search by Incident ID..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Select
                    value={statusFilter}
                    onValueChange={(value) => setStatusFilter(value as AutomationStatus | 'all')}
                >
                    <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        {allStatuses.map(status => (
                            <SelectItem key={status} value={status}>{status}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
             </div>
           </div>
            <LogQuery />
            <Separator className="my-4" />
           {filteredIncidents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredIncidents.map(incident => (
                  <IncidentCard key={incident.incident_id} incident={incident} onCardClick={handleCardClick} />
                ))}
            </div>
           ) : (
             <div className="flex flex-col items-center justify-center text-center py-16">
                <p className="text-lg font-semibold text-muted-foreground">No incidents to display.</p>
                <p className="text-sm text-muted-foreground">Use the Log Investigator to create incidents from log queries.</p>
             </div>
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


function IncidentsPage() {
  return (
    <IncidentsProvider>
      <IncidentsPageContent />
    </IncidentsProvider>
  )
}

export default withAuth(IncidentsPage);
