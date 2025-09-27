
"use client";

import { Header } from '@/components/header';
import { IncidentTable } from '@/components/dashboard/incident-table';
import { AppSidebar } from '@/components/sidebar';
import { SidebarInset } from '@/components/ui/sidebar';
import { StatsGrid } from '@/components/dashboard/stats-grid';
import withAuth from '@/components/with-auth';
import { useIncidents } from '@/context/incidents-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Bot, Upload } from 'lucide-react';
import { mockLogs } from '@/lib/data/mock-logs';
import { useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function LogAnalysisInput() {
  const { createIncidentsFromLogs, isCreatingIncidents } = useIncidents();
  const [query, setQuery] = useState('index="prod-kube-logs" cluster-name="gke-us-central1-c-1" namespace="ns1"');

  const handleAnalysis = () => {
    // In a real app, you would parse the query and filter logs.
    // For this mock, we'll just use a slice of the mock logs.
    const logsToAnalyze = mockLogs.filter(log => log.level === 'ERROR' || log.level === 'CRITICAL').slice(0, 10);
    createIncidentsFromLogs(logsToAnalyze);
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAnalysis();
    }
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Start Your Investigation</CardTitle>
        <CardDescription>
          Enter a Splunk-style query to analyze logs or upload a log file to begin.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-2">
            <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder='index="app-logs" level="ERROR"'
                className="font-mono flex-grow"
                disabled={isCreatingIncidents}
            />
            <div className="flex gap-2">
              <Button onClick={handleAnalysis} disabled={isCreatingIncidents} className="w-full sm:w-auto">
                  <Bot className="mr-2 h-4 w-4" />
                  Analyze Logs
              </Button>
              <Button variant="outline" disabled={isCreatingIncidents} className="w-full sm:w-auto">
                  <Upload className="mr-2 h-4 w-4" />
                  Import Logs
              </Button>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}


function DashboardPage() {
  const { incidents, isCreatingIncidents } = useIncidents();

  return (
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset>
          <Header />
          <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 bg-muted/40">
            <StatsGrid />
            <LogAnalysisInput />
            <div className="grid gap-4 md:gap-8 grid-cols-1">
              {incidents.length === 0 && !isCreatingIncidents ? (
                 <Alert>
                    <Bot className="h-4 w-4" />
                    <AlertTitle>No incidents detected yet.</AlertTitle>
                    <AlertDescription>
                        Get started by entering a Splunk query above to analyze your project logs and generate incidents.
                    </AlertDescription>
                </Alert>
              ) : (
                <div className="flex flex-col gap-4 md:gap-8">
                  <IncidentTable title="Live Incidents" description="Incidents requiring immediate attention." isPaginated={false} />
                  <div className="grid gap-4 md:gap-8 lg:grid-cols-2">
                     <IncidentTable 
                        title="Manual Investigations Needed" 
                        description="Incidents escalated for manual review." 
                        statusFilter="Manual Investigation"
                        isPaginated={false} 
                        emptyMessage="No incidents require manual investigation."
                      />
                      <IncidentTable 
                        title="Incidents Under Verification" 
                        description="Recently resolved incidents pending final confirmation." 
                        statusFilter="Under Verification"
                        isPaginated={false} 
                        emptyMessage="No incidents are currently under verification."
                      />
                  </div>
                </div>
              )}
            </div>
          </main>
        </SidebarInset>
      </div>
  )
}

export default withAuth(DashboardPage);
