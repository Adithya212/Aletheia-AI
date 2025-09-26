
"use client";

import { Header } from '@/components/header';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import { RunbookCatalog } from '@/components/automation/runbook-catalog';
import { RunbookStatus } from '@/components/dashboard/runbook-status';
import { Card } from '@/components/ui/card';
import withAuth from '@/components/with-auth';
import { IncidentsProvider } from '@/context/incidents-context';

function AutomationPage() {
  return (
    <IncidentsProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset>
          <Header />
          <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 bg-muted/40">
            <h1 className="text-2xl font-bold">Automation</h1>
            <div className="grid gap-8 grid-cols-1 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <RunbookCatalog />
                </div>
                <div>
                  <RunbookStatus />
                </div>
            </div>
          </main>
        </SidebarInset>
      </div>
    </IncidentsProvider>
  );
}

export default withAuth(AutomationPage);
