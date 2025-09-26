
"use client";

import { Header } from '@/components/header';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import withAuth from '@/components/with-auth';

function SettingsPage() {
  return (
    <div className="flex min-h-screen w-full">
      <AppSidebar />
      <SidebarInset>
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 bg-muted/40">
           <h1 className="text-2xl font-bold">Settings</h1>
           <Card>
              <CardHeader>
                <CardTitle>Configuration</CardTitle>
                <CardDescription>Settings page is under construction.</CardDescription>
              </CardHeader>
              <CardContent>
                <p>This is where application settings will be managed.</p>
              </CardContent>
           </Card>
        </main>
      </SidebarInset>
    </div>
  );
}

export default withAuth(SettingsPage);
