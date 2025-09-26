
"use client";

import { Header } from '@/components/header';
import { IncidentTable } from '@/components/dashboard/incident-table';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import { StatsGrid } from '@/components/dashboard/stats-grid';
import withAuth from '@/components/with-auth';
import { IncidentsProvider } from '@/context/incidents-context';

function DashboardPage() {
  return (
    <IncidentsProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset>
          <Header />
          <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 bg-muted/40">
            <StatsGrid />
            <div className="grid gap-4 md:gap-8 grid-cols-1">
              <div className="flex flex-col gap-4 md:gap-8">
                  <IncidentTable title="Live Incidents" description="Incidents requiring immediate attention." isPaginated={false} />
                  <IncidentTable 
                    title="Incidents Under Verification" 
                    description="Recently resolved incidents pending final confirmation." 
                    statusFilter="Under Verification"
                    isPaginated={false} 
                  />
              </div>
            </div>
          </main>
        </SidebarInset>
      </div>
    </IncidentsProvider>
  );
}

export default withAuth(DashboardPage);
