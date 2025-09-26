"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import {
  executeFix,
  runCorrelation,
  escalateForManualInvestigation,
} from "@/lib/actions";
import { initialIncidents as serverInitialIncidents } from "@/lib/data";
import type { Incident, ResolutionStatus } from "@/lib/types";
import {
  Loader2,
  MoreHorizontal,
  Sparkles,
  Check,
  X,
  FileClock,
} from "lucide-react";
import { useState, useTransition, useEffect, useMemo } from "react";
import { formatDistanceToNow } from "date-fns";
import { StatusBadge } from "./status-badge";

function ActionButtons({
  incident,
  isPending,
  onCorrelate,
  onApprove,
  onDeny,
}: {
  incident: Incident;
  isPending: boolean;
  onCorrelate: (i: Incident) => void;
  onApprove: (i: Incident) => void;
  onDeny: (i: Incident) => void;
}) {
  const isActionable =
    incident.resolution_status === "Pending Correlation" ||
    incident.resolution_status === "Pending Approval";

  if (isPending && isActionable) {
    return <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" />;
  }
  
  switch (incident.resolution_status) {
    case "Pending Correlation":
      return (
        <Button size="sm" onClick={() => onCorrelate(incident)}>
          <Sparkles className="mr-2 h-4 w-4" />
          Correlate
        </Button>
      );
    case "Pending Approval":
      return (
        <div className="flex justify-center gap-2">
          <Button size="sm" variant="outline" className="border-green-600 text-green-600 hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-900/50" onClick={() => onApprove(incident)}>
            <Check className="mr-2 h-4 w-4" />
            Approve
          </Button>
          <Button size="sm" variant="destructive" onClick={() => onDeny(incident)}>
            <X className="mr-2 h-4 w-4" />
            Deny
          </Button>
        </div>
      );
    case "Execution Failed":
    case "Manual Investigation":
      return (
        <Button size="sm" variant="secondary" onClick={() => onDeny(incident)}>
          <FileClock className="mr-2 h-4 w-4" />
          Re-investigate
        </Button>
      );
    default:
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>View Details</DropdownMenuItem>
            <DropdownMenuItem>View Logs</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
  }
}

export function IncidentTable() {
  const [incidents, setIncidents] = useState<Incident[]>(serverInitialIncidents);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  
  const [activeIncidentId, setActiveIncidentId] = useState<string | null>(null);

  useEffect(() => {
    // Generate the first incident on the client to avoid hydration mismatch
    setIncidents(prevIncidents => {
      const newIncidents = [...prevIncidents];
      const randomIncident = newIncidents.find(inc => inc.incident_id === 'INC_RANDOM_PLACEHOLDER');
      if (randomIncident) {
        randomIncident.incident_id = `INC${Math.floor(1000000 + Math.random() * 9000000)}`;
      }
      return newIncidents;
    });

    const interval = setInterval(() => {
      const newIncident: Incident = {
        incident_id: `INC${Math.floor(1000000 + Math.random() * 9000000)}`,
        service: ["payments-api", "auth-service", "frontend-app"][
          Math.floor(Math.random() * 3)
        ],
        anomaly_sources: `Datadog: { "metric": "HTTP_5xx_Rate", "value": ${Math.floor(
          10 + Math.random() * 10
        )}%, "service": "frontend-app" }`,
        initial_hypothesis: null,
        suggested_fix: null,
        confidence_score: null,
        human_approved_fix: null,
        resolution_status: "Pending Correlation",
        timestamp: new Date().toISOString(),
      };
      setIncidents((prev) => [newIncident, ...prev]);
      toast({
        title: "New Incident Detected",
        description: `Incident ${newIncident.incident_id} for service ${newIncident.service}.`,
      });
    }, 30000); // New incident every 30 seconds

    return () => clearInterval(interval);
  }, [toast]);

  const updateIncidentStatus = (
    id: string,
    status: ResolutionStatus,
    data?: Partial<Incident>
  ) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.incident_id === id ? { ...inc, resolution_status: status, ...data } : inc
      )
    );
  };

  const handleAction = (
    id: string,
    action: () => Promise<void>
  ) => {
    setActiveIncidentId(id);
    startTransition(async () => {
      await action();
      setActiveIncidentId(null);
    });
  };

  const handleCorrelate = (incident: Incident) => {
    handleAction(incident.incident_id, async () => {
      updateIncidentStatus(incident.incident_id, "Correlating");
      const result = await runCorrelation(incident);
      updateIncidentStatus(incident.incident_id, "Pending Approval", result);
      toast({
        title: "Correlation Complete",
        description: `AI has suggested a fix for ${incident.incident_id}.`,
      });
    });
  };

  const handleApprove = (incident: Incident) => {
    handleAction(incident.incident_id, async () => {
      if (!incident.suggested_fix) return;
      updateIncidentStatus(incident.incident_id, "Executing Fix");
      const result = await executeFix(
        incident.incident_id,
        incident.suggested_fix
      );
      if (result.success) {
        updateIncidentStatus(incident.incident_id, "Resolved");
        toast({
          title: "Fix Executed",
          description: result.message,
          variant: 'default',
          className: 'bg-green-100 dark:bg-green-900/50 border-green-300 dark:border-green-800'
        });
      } else {
        updateIncidentStatus(incident.incident_id, "Execution Failed");
        toast({
          variant: "destructive",
          title: "Execution Failed",
          description: result.message,
        });
      }
    });
  };

  const handleDeny = (incident: Incident) => {
    handleAction(incident.incident_id, async () => {
      await escalateForManualInvestigation(incident.incident_id);
      updateIncidentStatus(incident.incident_id, "Manual Investigation");
      toast({
        title: "Incident Escalated",
        description: `Incident ${incident.incident_id} requires manual investigation.`,
        variant: "default",
        className: 'bg-orange-100 dark:bg-orange-900/50 border-orange-300 dark:border-orange-800'
      });
    });
  };
  
  const sortedIncidents = useMemo(() => {
    return [...incidents].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [incidents]);

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Active Incidents</CardTitle>
        <CardDescription>
          Live feed of system incidents and AI-driven operational responses.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Incident ID</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Anomaly</TableHead>
                <TableHead>AI Hypothesis</TableHead>
                <TableHead className="text-right">Confidence</TableHead>
                <TableHead>Age</TableHead>
                <TableHead className="text-center w-[200px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedIncidents.map((incident) => (
                <TableRow
                  key={incident.incident_id}
                  className={isPending && activeIncidentId === incident.incident_id ? "opacity-50" : "transition-opacity"}
                >
                  <TableCell className="font-medium">{incident.incident_id}</TableCell>
                  <TableCell>{incident.service}</TableCell>
                  <TableCell>
                    <StatusBadge status={incident.resolution_status} />
                  </TableCell>
                  <TableCell className="max-w-xs truncate" title={incident.anomaly_sources}>{incident.anomaly_sources}</TableCell>
                  <TableCell className="max-w-xs truncate" title={incident.initial_hypothesis ?? undefined}>{incident.initial_hypothesis ?? "N/A"}</TableCell>
                  <TableCell className="text-right font-medium">
                    {incident.confidence_score
                      ? `${(incident.confidence_score * 100).toFixed(0)}%`
                      : "N/A"}
                  </TableCell>
                  <TableCell>
                    {formatDistanceToNow(new Date(incident.timestamp), {
                      addSuffix: true,
                    })}
                  </TableCell>
                  <TableCell className="text-center">
                    <ActionButtons 
                      incident={incident}
                      isPending={isPending && activeIncidentId === incident.incident_id}
                      onCorrelate={handleCorrelate}
                      onApprove={handleApprove}
                      onDeny={handleDeny}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
