
"use client";

import React, { useState, useTransition, useCallback, useMemo } from 'react';
import type { Incident } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getPriorityText } from "@/lib/utils";
import { format } from "date-fns";
import { FileText, Link, History, ShieldCheck, FileWarning, Check, X, FileClock, Loader2, Sparkles, PackageCheck, GitMerge, AlertCircle, Shield, Cpu, Database, ServerCrash, Clock, MemoryStick } from "lucide-react";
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import type { LucideIcon } from 'lucide-react';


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

type MockAlert = {
    source: 'Splunk' | 'Datadog';
    type: string;
    severity: 'Critical' | 'High' | 'Warning' | 'Medium';
    timestamp: string;
    details: string;
    icon: LucideIcon;
    color: string;
}

function generateMockAlerts(incident: Incident): MockAlert[] {
    const { service, description } = incident;

    const alertTemplates = {
        'payments-api': [
            { source: 'Datadog', type: 'API Latency', severity: 'Warning', details: 'p99 Latency for /v1/charge is over 800ms.', icon: Clock, color: 'text-orange-500' },
            { source: 'Splunk', type: 'Log Pattern', severity: 'High', details: 'High rate of "Failed to acquire lock on payment_processor_x" logs.', icon: AlertCircle, color: 'text-red-500' },
            { source: 'Datadog', type: 'CPU Utilization', severity: 'Critical', details: 'Host `payments-api-prod-3` CPU is at 98.2% saturation.', icon: Cpu, color: 'text-red-600' },
        ],
        'auth-service': [
            { source: 'Datadog', type: 'GC Pauses', severity: 'Warning', details: 'JVM garbage collection pause times are exceeding 1s.', icon: Clock, color: 'text-orange-500' },
            { source: 'Datadog', type: 'Memory Usage', severity: 'High', details: 'JVM heap usage has been over 85% for 15 minutes.', icon: MemoryStick, color: 'text-red-500' },
            { source: 'Splunk', type: 'Log Error', severity: 'Critical', details: 'Fatal "OutOfMemoryError: Java heap space" detected.', icon: ServerCrash, color: 'text-red-600' },
        ],
        'database-cluster': [
            { source: 'Datadog', type: 'Disk IO', severity: 'Warning', details: 'Disk I/O wait time is above 60% on replica `db-replica-2`.', icon: Cpu, color: 'text-yellow-500' },
            { source: 'Splunk', type: 'DB Query Warning', severity: 'High', details: 'Slow query detected: SELECT * from `user_events`... running for 98s.', icon: Database, color: 'text-red-500' },
            { source: 'Datadog', type: 'DB Connections', severity: 'Critical', details: 'Active connections are at 99.1% of the configured limit.', icon: GitMerge, color: 'text-red-600' },
        ],
        'frontend-app': [
            { source: 'Datadog', type: 'Page Load Time', severity: 'Warning', details: 'p95 page load time for `/checkout` is over 3.5s.', icon: Clock, color: 'text-orange-500' },
            { source: 'Splunk', type: 'Log Error', severity: 'High', details: 'High rate of "upstream connect error or disconnect/reset" to `payments-api`', icon: AlertCircle, color: 'text-red-500' },
            { source: 'Datadog', type: '5xx Error Rate', severity: 'Critical', details: 'HTTP 503 error rate from ELB is over 10%.', icon: ServerCrash, color: 'text-red-600' },
        ]
    };

    const templates = (alertTemplates[service as keyof typeof alertTemplates] || alertTemplates['frontend-app']);

    return templates.map((template, index) => ({
        ...template,
        timestamp: `${2 + index * 2}m ${15 + Math.floor(Math.random() * 30)}s ago`,
    })).sort((a,b) => b.timestamp.localeCompare(a.timestamp));
}

export function IncidentDetails({ incident: initialIncident }: { incident: Incident }) {
  const { incidents, activeIncidentId } = useIncidents();
  const [isPending] = useTransition();

  const incident = incidents.find(i => i.incident_id === initialIncident.incident_id) || initialIncident;
  
  const correlatedAlerts = useMemo(() => generateMockAlerts(incident), [incident]);
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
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
            
             <Card>
                <Accordion type="single" collapsible className="w-full" defaultValue='item-1'>
                <AccordionItem value="item-1">
                    <AccordionTrigger className="px-6">
                        <div className="flex items-center gap-2">
                            <GitMerge className="h-4 w-4"/>
                            <span className="font-semibold text-base">Alert Correlation</span>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 space-y-4">
                        <p className="text-sm text-muted-foreground italic">
                            AI Narrative: &quot;These {correlatedAlerts.length} alerts from various sources occurred within minutes, all pointing to resource exhaustion on the `{incident.service}` service.&quot;
                        </p>
                        <div className="space-y-3">
                            <TooltipProvider>
                                {correlatedAlerts.map(alert => (
                                <Tooltip key={alert.details}>
                                    <TooltipTrigger asChild>
                                        <div className="flex items-center gap-3 text-sm cursor-default">
                                            <alert.icon className={`h-4 w-4 shrink-0 ${alert.color}`} />
                                            <span className='font-mono text-xs text-muted-foreground w-20'>{alert.timestamp}</span>
                                            <span className="font-medium">{alert.source}:</span>
                                            <span className="text-muted-foreground truncate">{alert.type} - {alert.severity}</span>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>{alert.details}</p>
                                    </TooltipContent>
                                </Tooltip>
                                ))}
                            </TooltipProvider>
                        </div>
                    </AccordionContent>
                </AccordionItem>
                </Accordion>
            </Card>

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
            <Accordion type="single" collapsible className="w-full" defaultValue='item-1'>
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
    </div>
  );
}
