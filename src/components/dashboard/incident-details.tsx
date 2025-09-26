
"use client";

import React, { useState, useTransition, useCallback } from 'react';
import type { Incident } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getPriorityText } from "@/lib/utils";
import { format } from "date-fns";
import { FileText, Link, History, ShieldCheck, FileWarning, Check, X, FileClock, Loader2, Sparkles, PackageCheck, GitMerge } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";
import { Progress } from "../ui/progress";
import { useToast } from "@/hooks/use-toast";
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
import { useIncidents } from '@/context/incidents-context';
import Image from 'next/image';

function ActionButtons({
  incident,
  isPending,
}: {
  incident: Incident;
  isPending: boolean;
}) {
  const { handleApprove, handleDeny, handleCorrelate, handleResolve } = useIncidents();
  const { toast } = useToast();

  const onApprove = () => {
    handleApprove(incident, (result) => {
       if (result.success) {
          toast({
            title: "Fix Executing",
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
  }

  const onDeny = () => {
    handleDeny(incident, () => {
       toast({
          title: "Incident Escalated",
          description: `Incident ${incident.incident_id} requires manual investigation.`,
          variant: "default",
          className: 'bg-orange-100 dark:bg-orange-900/50 border-orange-300 dark:border-orange-800'
        });
    })
  }

  const onCorrelate = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleCorrelate(incident, () => {
       toast({
          title: "Correlation Complete",
          description: `AI has suggested a fix for ${incident.incident_id}.`,
        });
    });
  }
  
  const onResolve = () => {
      handleResolve(incident, () => {
          toast({
              title: "Incident Resolved",
              description: `Incident ${incident.incident_id} has been successfully closed.`
          });
      })
  }

  const isActionable = ["Awaiting Approval", "Pending Correlation", "Under Verification"].includes(incident.automation_status)

  if (isPending && isActionable) {
    return <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" />;
  }
  
  switch (incident.automation_status) {
    case "Pending Correlation":
      return (
        <Button onClick={onCorrelate} className="w-full" disabled={isPending}>
          <Sparkles className="mr-2 h-4 w-4" />
          Correlate with AI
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
            <Button size="sm" variant="destructive" className="flex-1" onClick={onDeny}>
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
              <AlertDialogAction onClick={onApprove} className="bg-green-600 hover:bg-green-700">Approve & Auto-Fix</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      );
    case "Under Verification":
        return (
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button className="w-full" variant="outline">
                        <PackageCheck className="mr-2 h-4 w-4" />
                        Mark as Resolved
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirm Incident Resolution</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to close this incident? This action assumes the fix has been verified and the service is stable.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={onResolve}>Confirm Resolution</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        );
    case "Runbook Failed":
    case "Manual Investigation":
      return (
        <Button size="sm" variant="secondary" onClick={onCorrelate} className="w-full">
          <FileClock className="mr-2 h-4 w-4" />
          Re-investigate with AI
        </Button>
      );
    default:
      return null; // No actions for other statuses in this view
  }
}


export function IncidentDetails({ incident: initialIncident }: { incident: Incident }) {
  const { incidents, activeIncidentId } = useIncidents();
  const [isPending] = useTransition();

  const incident = incidents.find(i => i.incident_id === initialIncident.incident_id) || initialIncident;
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Center Column: AI Diagnosis & Actions */}
        <div className="lg:col-span-3 space-y-6">
            <Card className="shadow-sm border-blue-200 dark:border-blue-900/60 bg-blue-50/20 dark:bg-blue-900/10">
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2 text-blue-900 dark:text-blue-200">
                        <ShieldCheck className="h-5 w-5"/>
                        SmartOps AI Diagnosis
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <h4 className="font-semibold text-sm">Root Cause Hypothesis</h4>
                        <p className="text-muted-foreground mt-1">{incident.initial_hypothesis || "Awaiting AI correlation..."}</p>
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

                    {incident.suggested_fix && (
                        <div>
                            <h4 className="font-semibold text-sm">Suggested Fix</h4>
                            <p className="text-sm text-muted-foreground font-mono bg-blue-100/50 dark:bg-blue-900/30 p-2 rounded-md mt-1">{incident.suggested_fix}</p>
                        </div>
                    )}

                    <ActionButtons 
                        incident={incident}
                        isPending={isPending && activeIncidentId === incident.incident_id}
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

            {/* Action History Timeline */}
            {incident.action_history && incident.action_history.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                           <History className="h-5 w-5"/>
                           Action History
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="relative pl-6">
                            <div className="absolute left-0 top-0 h-full w-0.5 bg-border -translate-x-1/2 ml-3"></div>
                            {incident.action_history.map((action, index) => (
                                <div key={index} className="relative mb-6 last:mb-0">
                                    <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-primary z-10 -translate-x-1/2 ml-1.5"></div>
                                    <p className="font-semibold">{action.action}</p>
                                    <p className="text-sm text-muted-foreground">{action.details}</p>
                                    <p className="text-xs text-muted-foreground mt-1">{format(new Date(action.timestamp), "MMM d, yyyy, h:mm:ss a")}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

        </div>

        {/* Right Column: ServiceNow & Anomaly Info */}
        <div className="lg:col-span-2 space-y-4">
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
                        <GitMerge className="h-4 w-4"/>
                        <span className="font-semibold text-base">Alert Correlation</span>
                    </div>
                </AccordionTrigger>
                <AccordionContent className="px-6">
                     <p className="text-sm text-muted-foreground mb-2">Visual representation of correlated alerts.</p>
                     <div className="flex items-center justify-center p-4 bg-muted/30 rounded-lg">
                        <Image 
                            src="https://picsum.photos/seed/graph-detail/600/400" 
                            alt="Incident Correlation Graph" 
                            width={600} 
                            height={400} 
                            className="rounded-md"
                            data-ai-hint="node graph"
                        />
                    </div>
                </AccordionContent>
              </AccordionItem>
               <AccordionItem value="item-2">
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
    </div>
  );
}

    