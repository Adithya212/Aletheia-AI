import { Header } from '@/components/header';
import { IncidentTable } from '@/components/dashboard/incident-table';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import { StatsGrid } from '@/components/dashboard/stats-grid';
import { IncidentCorrelationGraph } from '@/components/dashboard/incident-correlation-graph';
import { RunbookStatus } from '@/components/dashboard/runbook-status';

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full">
      <AppSidebar />
      <SidebarInset>
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 bg-muted/40">
          <StatsGrid />
          <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
             <div className="xl:col-span-2">
                <IncidentTable />
             </div>
             <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
                <IncidentCorrelationGraph />
                <RunbookStatus />
             </div>
          </div>
        </main>
      </SidebarInset>
    </div>
  );
}
