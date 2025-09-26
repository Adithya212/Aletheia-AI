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
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  executeFix,
  runCorrelation,
  escalateForManualInvestigation,
  getNewIncident
} from "@/lib/actions";
import { initialIncidents as serverInitialIncidents } from "@/lib/data";
import type { Incident, AutomationStatus } from "@/lib/types";
import {
  Loader2,
  MoreHorizontal,
  Sparkles,
  Check,
  X,
  FileClock,
  Wand2,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import React, { useState, useTransition, useEffect, useMemo, useCallback } from "react";
import { formatDistanceToNow } from "date-fns";
import { StatusBadge } from "./status-badge";
import { IncidentDetails } from "./incident-details";
import { cn } from "@/lib/utils";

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
    incident.automation_status === "Pending Correlation" ||
    incident.automation_status === "Awaiting Approval";

  if (isPending && isActionable) {
    return <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" />;
  }
  
  switch (incident.automation_status) {
    case "Pending Correlation":
      return (
        <Button size="sm" onClick={() => onCorrelate(incident)}>
          <Sparkles className="mr-2 h-4 w-4" />
          Correlate
        </Button>
      );
    case "Awaiting Approval":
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
    case "Runbook Failed":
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
  const [expandedIncidents, setExpandedIncidents] = useState<Set<string>>(new Set());

  const toggleExpand = (incidentId: string) => {
    setExpandedIncidents(prev => {
      const newSet = new Set(prev);
      if (newSet.has(incidentId)) {
        newSet.delete(incidentId);
      } else {
        newSet.add(incidentId);
      }
      return newSet;
    });
  };

  useEffect(() => {
    const interval = setInterval(async () => {
      const newIncident = await getNewIncident();
      setIncidents((prev) => [newIncident, ...prev]);
      toast({
        title: "New Incident Detected",
        description: `Incident ${newIncident.incident_id} for service ${newIncident.service}.`,
      });
    }, 30000); // New incident every 30 seconds

    return () => clearInterval(interval);
  }, [toast]);

  const updateIncidentStatus = useCallback(
    (
      id: string,
      status: AutomationStatus,
      data?: Partial<Incident>
    ) => {
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.incident_id === id ? { ...inc, automation_status: status, ...data } : inc
        )
      );
    },
    []
  );

  const handleAction = useCallback(
    (
      id: string,
      action: () => Promise<void>
    ) => {
      setActiveIncidentId(id);
      startTransition(async () => {
        try {
          await action();
        } catch (error) {
          console.error("Action failed", error);
          toast({
            variant: "destructive",
            title: "An error occurred",
            description: "Could not complete the requested action.",
          });
        } finally {
          setActiveIncidentId(null);
        }
      });
    },
    [toast]
  );

  const handleCorrelate = useCallback(
    (incident: Incident) => {
      handleAction(incident.incident_id, async () => {
        updateIncidentStatus(incident.incident_id, "Correlating");
        const result = await runCorrelation(incident);
        updateIncidentStatus(incident.incident_id, "Awaiting Approval", result);
        toast({
          title: "Correlation Complete",
          description: `AI has suggested a fix for ${incident.incident_id}.`,
        });
      });
    },
    [handleAction, updateIncidentStatus, toast]
  );

  const handleApprove = useCallback(
    (incident: Incident) => {
      handleAction(incident.incident_id, async () => {
        if (!incident.suggested_fix) return;
        updateIncidentStatus(incident.incident_id, "Runbook Executing");
        const result = await executeFix(
          incident.incident_id,
          incident.suggested_fix
        );
        if (result.success) {
          updateIncidentStatus(incident.incident_id, "Resolution Applied");
          toast({
            title: "Fix Executed",
            description: result.message,
            variant: 'default',
            className: 'bg-green-100 dark:bg-green-900/50 border-green-300 dark:border-green-800'
          });
        } else {
          updateIncidentStatus(incident.incident_id, "Runbook Failed");
          toast({
            variant: "destructive",
            title: "Execution Failed",
            description: result.message,
          });
        }
      });
    },
    [handleAction, updateIncidentStatus, toast]
  );

  const handleDeny = useCallback(
    (incident: Incident) => {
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
    },
    [handleAction, updateIncidentStatus, toast]
  );
  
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
                <TableHead className="w-[40px]"></TableHead>
                <TableHead className="w-[120px]">Incident ID</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Automation Status</TableHead>
                <TableHead>AI Hypothesis</TableHead>
                <TableHead className="text-right">Confidence</TableHead>
                <TableHead>Age</TableHead>
                <TableHead className="text-center w-[200px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedIncidents.map((incident) => (
                <React.Fragment key={incident.incident_id}>
                <TableRow
                  className={cn("transition-colors", isPending && activeIncidentId === incident.incident_id ? "opacity-50" : "")}
                  onClick={() => toggleExpand(incident.incident_id)}
                >
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                       {expandedIncidents.has(incident.incident_id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                  </TableCell>
                  <TableCell className="font-medium">{incident.incident_id}</TableCell>
                  <TableCell>{incident.service}</TableCell>
                  <TableCell>
                    <StatusBadge status={incident.automation_status} />
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    <div className="flex items-center gap-2">
                        {incident.initial_hypothesis && <Wand2 className="h-4 w-4 text-primary shrink-0" />}
                        <span title={incident.initial_hypothesis ?? undefined}>{incident.initial_hypothesis ?? "N/A"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {incident.confidence_score ? (
                      <div className="flex items-center justify-end gap-2">
                         <span>{(incident.confidence_score * 100).toFixed(0)}%</span>
                        <Progress value={incident.confidence_score * 100} className="w-24 h-2" />
                      </div>
                    ) : (
                      "N/A"
                    )}
                  </TableCell>
                  <TableCell>
                    {formatDistanceToNow(new Date(incident.timestamp), {
                      addSuffix: true,
                    })}
                  </TableCell>
                  <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                    <ActionButtons 
                      incident={incident}
                      isPending={isPending && activeIncidentId === incident.incident_id}
                      onCorrelate={handleCorrelate}
                      onApprove={handleApprove}
                      onDeny={handleDeny}
                    />
                  </TableCell>
                </TableRow>
                {expandedIncidents.has(incident.incident_id) && (
                    <TableRow key={`${incident.incident_id}-details`}>
                        <TableCell colSpan={8}>
                            <IncidentDetails incident={incident} />
                        </TableCell>
                    </TableRow>
                )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
