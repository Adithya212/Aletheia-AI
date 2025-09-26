
"use client";

import { Header } from '@/components/header';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import { MttrTrendChart } from '@/components/analytics/mttr-trend-chart';
import { AutomationImpactChart } from '@/components/analytics/automation-impact-chart';
import { UptimeChart } from '@/components/analytics/uptime-chart';
import withAuth from '@/components/with-auth';
import { IncidentsProvider } from '@/context/incidents-context';

function AnalyticsPage() {
  return (
    <IncidentsProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset>
          <Header />
          <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 bg-muted/40">
            <h1 className="text-2xl font-bold">Analytics & Trends</h1>
            <div className="grid gap-8">
                <MttrTrendChart />
                <div className="grid gap-8 grid-cols-1 xl:grid-cols-2">
                  <AutomationImpactChart />
                  <UptimeChart />
                </div>
            </div>
          </main>
        </SidebarInset>
      </div>
    </IncidentsProvider>
  );
}

export default withAuth(AnalyticsPage);
