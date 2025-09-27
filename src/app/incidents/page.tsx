
"use client";

import React, { useMemo, useState, useTransition } from 'react';
import { Header } from '@/components/header';
import { IncidentCard } from '@/components/dashboard/incident-card';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import type { Incident, AutomationStatus } from '@/lib/types';
import { IncidentDetailsModal } from '@/components/dashboard/incident-details-modal';
import { useIncidents } from '@/context/incidents-context';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Search } from 'lucide-react';
import { allStatuses } from '@/lib/types';
import withAuth from '@/components/with-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { IncidentTable } from '@/components/dashboard/incident-table';


function IncidentsPage() {
  const { incidents, selectedIncidentId, setSelectedIncidentId, isCreatingIncidents } = useIncidents();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<AutomationStatus | 'all'>('all');
  
  const selectedIncident = useMemo(() => {
    return incidents.find(inc => inc.incident_id === selectedIncidentId) ?? null;
  }, [incidents, selectedIncidentId]);

  const filteredIncidents = useMemo(() => {
    return incidents
      .filter(inc => {
        // Exclude 'Under Verification' from the main list
        if (inc.automation_status === 'Under Verification') return false;

        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = searchTerm === '' || 
                              inc.incident_id.toLowerCase().includes(searchLower) ||
                              inc.service.toLowerCase().includes(searchLower) ||
                              (inc.initial_hypothesis && inc.initial_hypothesis.toLowerCase().includes(searchLower));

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
            <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle>All Incidents</CardTitle>
                  <CardDescription>Browse and manage all open and historical incidents.</CardDescription>
                </CardHeader>
                <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
                       <div className="flex items-center gap-2 w-full sm:w-auto flex-1">
                            <div className="relative w-full sm:w-64">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search incidents..."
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

                    {isCreatingIncidents ? (
                        <div className="flex flex-col items-center justify-center text-center py-16">
                            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                            <p className="text-lg font-semibold text-muted-foreground">Analyzing logs and creating incidents...</p>
                            <p className="text-sm text-muted-foreground">This may take a moment.</p>
                        </div>
                    ) : filteredIncidents.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {filteredIncidents.map(incident => (
                            <IncidentCard key={incident.incident_id} incident={incident} onCardClick={handleCardClick} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center py-16">
                            <p className="text-lg font-semibold text-muted-foreground">No incidents to display.</p>
                            <p className="text-sm text-muted-foreground">Go to the Home dashboard to analyze logs and create incidents.</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <IncidentTable 
              title="Incidents Under Verification" 
              description="Recently resolved incidents pending final confirmation." 
              statusFilter="Under Verification"
              isPaginated={true} 
              emptyMessage="No incidents are currently under verification."
            />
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

export default withAuth(IncidentsPage);
