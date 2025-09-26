
"use client";

import React, { useState, useTransition, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
} from "@/lib/actions";
import type { Incident, AutomationStatus } from "@/lib/types";
import {
  Loader2,
  MoreHorizontal,
  Sparkles,
  Check,
  X,
  FileClock,
  Wand2,
  ShieldQuestion,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import { IncidentDetails } from "./incident-details";
import { cn, getPriorityText, timeSince } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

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

  const handleConfirmation = (e: React.MouseEvent, action: (i: Incident) => void) => {
    e.stopPropagation();
    action(incident);
  };
  
  switch (incident.automation_status) {
    case "Pending Correlation":
      return (
        <Button size="sm" onClick={(e) => handleConfirmation(e, onCorrelate)} className="w-full">
          <Sparkles className="mr-2 h-4 w-4" />
          Correlate
        </Button>
      );
    case "Awaiting Approval":
      return (
        <AlertDialog>
          <div className="flex justify-center gap-2">
            <AlertDialogTrigger asChild>
               <Button size="sm" variant="outline" className="flex-1 border-green-600 text-green-600 hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-900/50" onClick={e => e.stopPropagation()}>
                <Check className="mr-2 h-4 w-4" />
                Approve
              </Button>
            </AlertDialogTrigger>
            <Button size="sm" variant="destructive" className="flex-1" onClick={(e) => handleConfirmation(e, onDeny)}>
              <X className="mr-2 h-4 w-4" />
              Deny
            </Button>
          </div>
          <AlertDialogContent onClick={e => e.stopPropagation()}>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm AI-Suggested Fix</AlertDialogTitle>
              <AlertDialogDescription>
                You are about to execute the following runbook:
                <div className="font-mono bg-muted p-2 my-2 rounded-md text-sm text-foreground">{incident.suggested_fix}</div>
                This action cannot be undone. Are you sure you want to proceed?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={(e) => handleConfirmation(e, onApprove)} className="bg-green-600 hover:bg-green-700">Approve & Auto-Fix</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      );
    case "Runbook Failed":
    case "Manual Investigation":
      return (
        <Button size="sm" variant="secondary" onClick={(e) => handleConfirmation(e, onDeny)} className="w-full">
          <FileClock className="mr-2 h-4 w-4" />
          Re-investigate
        </Button>
      );
    default:
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0" onClick={e => e.stopPropagation()}>
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={e => e.stopPropagation()}>
            <DropdownMenuItem>View Logs</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
  }
}

export function IncidentCard({ incident: initialIncident }: { incident: Incident }) {
  const [incident, setIncident] = useState(initialIncident);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const [isExpanded, setIsExpanded] = useState(false);

  const updateIncidentStatus = useCallback(
    (
      status: AutomationStatus,
      data?: Partial<Incident>
    ) => {
      setIncident((prev) => ({ ...prev, automation_status: status, ...data, action_history: data?.action_history ? [...prev.action_history, ...data.action_history] : prev.action_history }));
    },
    []
  );

  const handleAction = useCallback(
    (action: () => Promise<void>) => {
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
        }
      });
    },
    [toast]
  );

  const handleCorrelate = useCallback(
    (incidentToCorrelate: Incident) => {
      handleAction(async () => {
        updateIncidentStatus("Correlating");
        const result = await runCorrelation(incidentToCorrelate);
        updateIncidentStatus("Awaiting Approval", result);
        toast({
          title: "Correlation Complete",
          description: `AI has suggested a fix for ${incidentToCorrelate.incident_id}.`,
        });
      });
    },
    [handleAction, updateIncidentStatus, toast]
  );

  const handleApprove = useCallback(
    (incidentToApprove: Incident) => {
      handleAction(async () => {
        if (!incidentToApprove.suggested_fix) return;
        updateIncidentStatus("Runbook Executing");
        const result = await executeFix(
          incidentToApprove.incident_id,
          incidentToApprove.suggested_fix
        );
        updateIncidentStatus(result.success ? "Resolution Applied" : "Runbook Failed", { action_history: result.action_history });
        
        if (result.success) {
          toast({
            title: "Fix Executed",
            description: result.message,
            variant: 'default',
            className: 'bg-green-100 dark:bg-green-900/50 border-green-300 dark:border-green-800'
          });
        } else {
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
    (incidentToDeny: Incident) => {
      handleAction(async () => {
        const result = await escalateForManualInvestigation(incidentToDeny.incident_id);
        updateIncidentStatus("Manual Investigation", { action_history: result.action_history });
        toast({
          title: "Incident Escalated",
          description: `Incident ${incidentToDeny.incident_id} requires manual investigation.`,
          variant: "default",
          className: 'bg-orange-100 dark:bg-orange-900/50 border-orange-300 dark:border-orange-800'
        });
      });
    },
    [handleAction, updateIncidentStatus, toast]
  );

  return (
    <Card className={cn("flex flex-col transition-all duration-300", isPending ? "opacity-50" : "", isExpanded ? "col-span-1 md:col-span-2 lg:col-span-3 xl:col-span-4" : "")}>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="text-lg">{incident.incident_id}</CardTitle>
                <CardDescription className={cn(
                    incident.priority === 1 ? 'text-red-500' : 
                    incident.priority === 2 ? 'text-orange-500' :
                    'text-muted-foreground'
                )}>{getPriorityText(incident.priority)}</CardDescription>
            </div>
            <StatusBadge status={incident.automation_status} />
        </div>
        <p className="text-sm text-muted-foreground pt-2">{incident.service}</p>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="flex items-start gap-2 text-sm min-h-[40px]">
            {incident.initial_hypothesis ? <Wand2 className="h-4 w-4 text-primary shrink-0 mt-1" /> : <ShieldQuestion className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />}
            <span className="truncate" title={incident.initial_hypothesis ?? "Awaiting correlation"}>{incident.initial_hypothesis ?? "Awaiting correlation..."}</span>
        </div>
        {incident.confidence_score !== null && (
            <div>
                 <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium">Confidence</span>
                    <span className="text-sm font-bold text-primary">{(incident.confidence_score * 100).toFixed(0)}%</span>
                </div>
                <Progress value={incident.confidence_score * 100} className="h-2" />
            </div>
        )}
        {isExpanded && <IncidentDetails incident={incident} />}
      </CardContent>
      <CardFooter className="flex-col gap-4">
        <ActionButtons
            incident={incident}
            isPending={isPending}
            onCorrelate={handleCorrelate}
            onApprove={handleApprove}
            onDeny={handleDeny}
        />
        <Button variant="ghost" size="sm" className="w-full" onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? "Show Less" : "Show More"}
            {isExpanded ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
        </Button>
      </CardFooter>
    </Card>
  );
}
