import { Header } from '@/components/header';
import { IncidentTable } from '@/components/dashboard/incident-table';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';

export default function IncidentsPage() {
  return (
    <div className="flex min-h-screen w-full">
      <AppSidebar />
      <SidebarInset>
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 bg-muted/40">
           <h1 className="text-2xl font-bold">Incident Management</h1>
           <IncidentTable />
        </main>
      </SidebarInset>
    </div>
  );
}
