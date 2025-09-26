import { Header } from '@/components/header';
import { IncidentTable } from '@/components/dashboard/incident-table';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import { StatsGrid } from '@/components/dashboard/stats-grid';
import { IncidentCorrelationGraph } from '@/components/dashboard/incident-correlation-graph';
import { RunbookStatus } from '@/components/dashboard/runbook-status';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Calendar } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

function IncidentHeatmapPlaceholder() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calendar className="h-5 w-5" />
          Incident Heatmap
        </CardTitle>
        <CardDescription>
          Incident frequency and severity by day. (Coming Soon)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center h-64 bg-muted/50 rounded-md">
          <p className="text-muted-foreground text-sm">Heatmap visualization will be here.</p>
        </div>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full">
      <AppSidebar />
      <SidebarInset>
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 bg-muted/40">
          <StatsGrid />
          <div className="grid gap-4 md:gap-8 grid-cols-1 lg:grid-cols-5">
             <div className="lg:col-span-3 flex flex-col gap-4 md:gap-8">
                <IncidentTable title="Live Incidents" description="Top 5 highest severity incidents requiring attention." isPaginated={false} />
                <IncidentTable 
                  title="Incidents Under Verification" 
                  description="Recently resolved incidents pending final confirmation." 
                  statusFilter="Under Verification"
                  isPaginated={false} 
                />
             </div>
             <div className="lg:col-span-2 grid auto-rows-max gap-4 md:gap-8">
                <IncidentCorrelationGraph />
                <IncidentHeatmapPlaceholder />
             </div>
          </div>
        </main>
      </SidebarInset>
    </div>
  );
}
