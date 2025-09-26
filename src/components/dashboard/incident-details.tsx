
"use client";

import React, { useState, useTransition, useCallback } from 'react';
import type { Incident, AutomationStatus } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getPriorityText } from "@/lib/utils";
import { format } from "date-fns";
import { FileText, Link, History, ShieldCheck, FileWarning, Sparkles, Check, X, FileClock, Loader2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";
import { Progress } from "../ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  executeFix,
  runCorrelation,
  escalateForManualInvestigation,
} from "@/lib/actions";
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
  
  switch (incident.automation_status) {
    case "Pending Correlation":
      return (
        <Button size="sm" onClick={() => onCorrelate(incident)} className="w-full">
          <Sparkles className="mr-2 h-4 w-4" />
          Correlate
        </Button>
      );
    case "Awaiting Approval":
      return (
        <AlertDialog>
          <div className="flex justify-center gap-2">
            <AlertDialogTrigger asChild>
               <Button size="sm" variant="outline" className="flex-1 border-green-600 text-green-600 hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-900/50">
                <Check className="mr-2 h-4 w-4" />
                Approve
              </Button>
            </AlertDialogTrigger>
            <Button size="sm" variant="destructive" className="flex-1" onClick={() => onDeny(incident)}>
              <X className="mr-2 h-4 w-4" />
              Deny
            </Button>
          </div>
          <AlertDialogContent>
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
              <AlertDialogAction onClick={() => onApprove(incident)} className="bg-green-600 hover:bg-green-700">Approve & Auto-Fix</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      );
    case "Runbook Failed":
    case "Manual Investigation":
      return (
        <Button size="sm" variant="secondary" onClick={() => onDeny(incident)} className="w-full">
          <FileClock className="mr-2 h-4 w-4" />
          Re-investigate
        </Button>
      );
    default:
      return null; // No actions for other statuses in this view
  }
}


export function IncidentDetails({ incident: initialIncident, onIncidentUpdate }: { incident: Incident, onIncidentUpdate: (incident: Incident) => void }) {
  const [incident, setIncident] = useState(initialIncident);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  React.useEffect(() => {
    setIncident(initialIncident);
  }, [initialIncident]);

  const updateIncidentStatus = useCallback(
    (
      status: AutomationStatus,
      data?: Partial<Incident>
    ) => {
      const updatedIncident = { ...incident, automation_status: status, ...data, action_history: data?.action_history ? [...incident.action_history, ...data.action_history] : incident.action_history };
      setIncident(updatedIncident);
      onIncidentUpdate(updatedIncident);
    },
    [incident, onIncidentUpdate]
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
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column: AI Diagnosis & Actions */}
        <Card className="col-span-1 md:col-span-2 shadow-sm border-blue-200 dark:border-blue-900/60 bg-blue-50/20 dark:bg-blue-900/10">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-blue-900 dark:text-blue-200">
                <ShieldCheck className="h-5 w-5"/>
                SmartOps AI Diagnosis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
             <div>
                <h4 className="font-semibold text-sm">Root Cause Hypothesis</h4>
                <p className="text-muted-foreground mt-1">{incident.initial_hypothesis || "Not available"}</p>
             </div>
             
             {incident.confidence_score !== null && (
              <div>
                  <div className="flex justify-between items-center">
                      <h4 className="font-semibold text-sm">Confidence Score</h4>
                      <span className="font-bold text-blue-800 dark:text-blue-300">{(incident.confidence_score * 100).toFixed(0)}%</span>
                  </div>
                  <Progress value={incident.confidence_score * 100} className="w-full h-2 mt-2" />
              </div>
             )}

             <div>
                <h4 className="font-semibold text-sm">Suggested Fix</h4>
                <p className="text-sm text-muted-foreground font-mono bg-blue-100/50 dark:bg-blue-900/30 p-2 rounded-md mt-1">{incident.suggested_fix || "Not available"}</p>
             </div>

             <ActionButtons 
                incident={incident}
                isPending={isPending}
                onCorrelate={handleCorrelate}
                onApprove={handleApprove}
                onDeny={handleDeny}
             />

             {incident.resolution_history_link && (
                 <Button variant="link" asChild className="p-0 h-auto text-sm">
                    <a href={incident.resolution_history_link} target="_blank">
                        <Link className="mr-2 h-4 w-4" />
                        View Past Resolution History
                    </a>
                 </Button>
             )}
          </CardContent>
        </Card>

        {/* Right Column: ServiceNow & Anomaly Info */}
        <div className="space-y-4">
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    ServiceNow Record
                </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
                <div>
                    <p className="font-semibold">Priority</p>
                    <p className="text-muted-foreground">{getPriorityText(incident.priority)}</p>
                </div>
                <div>
                    <p className="font-semibold">Description</p>
                    <p className="text-muted-foreground">{incident.description}</p>
                </div>
            </CardContent>
          </Card>
          
          <Card>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="px-6">
                    <div className="flex items-center gap-2">
                        <FileWarning className="h-4 w-4"/>
                        <span className="font-semibold text-base">Anomaly Data</span>
                    </div>
                </AccordionTrigger>
                <AccordionContent className="px-6">
                     <p className="text-xs font-mono bg-slate-100 dark:bg-slate-800 p-2 rounded-md">{incident.anomaly_sources}</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Card>
        </div>

      </div>
        {/* Action History Timeline */}
        {incident.action_history && incident.action_history.length > 0 && (
            <div className="mt-6">
                 <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <History className="h-5 w-5"/>
                    Action History
                </h3>
                <div className="relative pl-6">
                    <div className="absolute left-0 top-0 h-full w-0.5 bg-border -translate-x-1/2 ml-3"></div>
                    {incident.action_history.map((action, index) => (
                        <div key={index} className="relative mb-6">
                            <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-primary z-10 -translate-x-1/2 ml-1.5"></div>
                            <p className="font-semibold">{action.action}</p>
                            <p className="text-sm text-muted-foreground">{action.details}</p>
                            <p className="text-xs text-muted-foreground mt-1">{format(new Date(action.timestamp), "MMM d, yyyy, h:mm:ss a")}</p>
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
  );
}
