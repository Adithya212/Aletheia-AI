
"use client";

import React, { useMemo, useState } from 'react';
import type { Incident } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getPriorityText } from "@/lib/utils";
import { format } from "date-fns";
import { FileText, Link, History, ShieldCheck, FileWarning, Check, X, FileClock, Loader2, Sparkles, PackageCheck, GitMerge, AlertCircle, Shield, Cpu, Database, ServerCrash, Clock, MemoryStick, Server, LogIn, ThumbsUp, ThumbsDown, Send } from "lucide-react";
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
import { FeedbackPrompt } from './feedback-prompt';
import type { FeedbackReason } from './feedback-prompt';
import { Textarea } from '../ui/textarea';


function ActionButtons({
  incident,
  isPending,
  onDenyWithFeedback,
}: {
  incident: Incident;
  isPending: boolean;
  onDenyWithFeedback: () => void;
}) {
  const { handleApprove, handleCorrelate, handleResolve } = useIncidents();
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

  const isActionable = ["Awaiting Approval", "Pending Correlation", "Under Verification", "Manual Investigation"].includes(incident.automation_status)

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
            <Button size="sm" variant="destructive" className="flex-1" onClick={onDenyWithFeedback}>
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
      return (
        <Button size="sm" variant="secondary" onClick={onCorrelate} className="w-full">
          <FileClock className="mr-2 h-4 w-4" />
          Re-investigate with AI
        </Button>
      );
    case "Manual Investigation":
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
                            Have you completed the manual investigation and confirmed the fix?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={onResolve}>Confirm Resolution</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        )
    default:
      return null; // No actions for other statuses in this view
  }
}

type MockAlert = {
    source: 'Splunk' | 'Datadog';
    type: 'Log' | 'Metric';
    level: 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';
    timestamp: string;
    message: string;
    icon: LucideIcon;
    color: string;
}

function generateMockAlerts(incident: Incident): {source: 'Splunk' | 'Datadog', alerts: MockAlert[], narrative: string} {
    const service = incident.service as keyof typeof alertTemplates;
    const source: 'Splunk' | 'Datadog' = Math.random() > 0.5 ? 'Splunk' : 'Datadog';
    
    const alertTemplates = {
        'payments-api': {
            Datadog: [
                { type: 'Metric', level: 'WARN', message: `p99 latency for 'charge.create' is at 789ms.`, icon: Clock, color: 'text-yellow-500'},
                { type: 'Metric', level: 'WARN', message: `CPU utilization for pod ${service}-78f... is at 85.1%.`, icon: Cpu, color: 'text-yellow-500'},
                { type: 'Metric', level: 'ERROR', message: `p99 latency for 'charge.create' has breached SLO at 1120ms.`, icon: Clock, color: 'text-red-500'},
                { type: 'Metric', level: 'CRITICAL', message: `CPU utilization for pod ${service}-78f... is CRITICAL at 98.6%.`, icon: Cpu, color: 'text-red-600'},
            ],
            Splunk: [
                 { type: 'Log', level: 'INFO', message: `[payments-api-78f...] New deployment version v1.2.3 rollout complete.`, icon: Server, color: 'text-blue-500'},
                 { type: 'Log', level: 'WARN', message: `[payments-api-78f...] Timeout acquiring lock for payment_processor_stripe. Retrying...`, icon: AlertCircle, color: 'text-yellow-500'},
                 { type: 'Log', level: 'ERROR', message: `[payments-api-78f...] Failed to acquire lock for payment_processor_stripe after 3 retries.`, icon: AlertCircle, color: 'text-red-500'},
                 { type: 'Log', level: 'ERROR', message: `[payments-api-78f...] Service thread contention detected. 15 threads blocked.`, icon: AlertCircle, color: 'text-red-600'},
            ]
        },
        'auth-service': {
            Datadog: [
                { type: 'Metric', level: 'WARN', message: 'JVM GC pause duration is high (p95 > 1.2s).', icon: Clock, color: 'text-yellow-500'},
                { type: 'Metric', level: 'ERROR', message: 'JVM Heap usage has been > 85% for 10 minutes.', icon: MemoryStick, color: 'text-red-500'},
                { type: 'Metric', level: 'ERROR', message: 'High rate of 500 errors on /login endpoint.', icon: ServerCrash, color: 'text-red-500'},
                { type: 'Metric', level: 'CRITICAL', message: 'Auth-service pods are restarting due to OOMKilled.', icon: ServerCrash, color: 'text-red-600'},
            ],
            Splunk: [
                { type: 'Log', level: 'WARN', message: 'High number of invalid login attempts from IP 1.2.3.4', icon: Shield, color: 'text-yellow-500'},
                { type: 'Log', level: 'WARN', message: 'JWT signing key is nearing expiration (24 hours).', icon: Shield, color: 'text-yellow-500'},
                { type: 'Log', level: 'ERROR', message: '`OutOfMemoryError: Java heap space` detected in pod auth-service-123.', icon: ServerCrash, color: 'text-red-500'},
                { type: 'Log', level: 'ERROR', message: 'Failed to connect to Redis cache for session storage.', icon: Database, color: 'text-red-500'},
            ]
        },
        'database-cluster': {
             Datadog: [
                { type: 'Metric', level: 'WARN', message: 'Disk I/O wait time is above 60% on replica `db-replica-2`.', icon: Cpu, color: 'text-yellow-500' },
                { type: 'Metric', level: 'ERROR', message: 'Slow query detected: SELECT * from `user_events`... running for 98s.', icon: Database, color: 'text-red-500' },
                { type: 'Metric', level: 'CRITICAL', message: 'Active connections are at 99.1% of the configured limit.', icon: GitMerge, color: 'text-red-600' },
                { type: 'Metric', level: 'CRITICAL', message: 'Replication lag between primary and replica `db-replica-2` is over 5 minutes.', icon: Clock, color: 'text-red-600' },
             ],
             Splunk: [
                { type: 'Log', level: 'WARN', message: 'Long running transaction detected on `user_profiles` table.', icon: Clock, color: 'text-yellow-500'},
                { type: 'Log', 'level': 'ERROR', message: 'DEADLOCK DETECTED. Transaction has been rolled back.', icon: AlertCircle, color: 'text-red-500'},
                { type: 'Log', level: 'ERROR', message: 'Max connection limit reached for user `app_user`.', icon: LogIn, color: 'text-red-500'},
                { type: 'Log', level: 'CRITICAL', message: 'Database primary `pg-master-1` is not responding to health checks.', icon: ServerCrash, color: 'text-red-600'},
             ]
        },
        'frontend-app': {
             Datadog: [
                { type: 'Metric', level: 'WARN', message: 'p95 page load time for `/checkout` is over 3.5s.', icon: Clock, color: 'text-orange-500' },
                { type: 'Metric', level: 'ERROR', message: 'High rate of "upstream connect error or disconnect/reset" to `payments-api`', icon: AlertCircle, color: 'text-red-500' },
                { type: 'Metric', level: 'CRITICAL', message: 'HTTP 503 error rate from ELB is over 10%.', icon: ServerCrash, color: 'text-red-600' },
                { type: 'Metric', level: 'CRITICAL', message: 'CDN is reporting high cache miss ratio for static assets.', icon: Server, color: 'text-red-500' },
             ],
             Splunk: [
                { type: 'Log', level: 'WARN', message: 'Multiple 404s for /assets/main.css', icon: FileWarning, color: 'text-yellow-500'},
                { type: 'Log', level: 'ERROR', message: 'Upstream service `payments-api` returned 503 to `frontend-app`', icon: AlertCircle, color: 'text-red-500'},
                { type: 'Log', level: 'ERROR', message: '`TypeError: Cannot read properties of undefined (reading "map")` in component CheckoutFlow.js', icon: FileWarning, color: 'text-red-500'},
                { type: 'Log', level: 'ERROR', message: 'Hydration failed because the initial UI does not match what was rendered on the server.', icon: ServerCrash, color: 'text-red-600'},
             ]
        }
    };

    const templates = (alertTemplates[service] || alertTemplates['frontend-app'])[source];
    const alertCount = templates.length;
    const narrative = `AI has correlated ${alertCount} events from ${source}. The timeline shows initial warnings for ${service} (e.g., high latency or minor errors), which escalated to critical alerts indicating resource exhaustion or service failure. This pattern strongly suggests an internal service fault.`

    return {
        source,
        narrative,
        alerts: templates.map((template, index) => ({
            ...template,
            source: source,
            timestamp: `${2 + (alertCount - index -1) * 2}m ${15 + Math.floor(Math.random() * 30)}s ago`,
        })).sort((a,b) => b.timestamp.localeCompare(a.timestamp))
    }
}

type FeedbackTarget = 'hypothesis' | 'fix';

function ManualInvestigationFeedback({
  onThumbsDown,
  feedbackTarget
} : {
  onThumbsDown: (target: FeedbackTarget) => void;
  feedbackTarget: FeedbackTarget;
}) {
    return (
        <div className="flex items-center gap-2">
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-green-600 hover:bg-green-100 hover:text-green-700">
                            <ThumbsUp className="h-4 w-4"/>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Suggestion is correct</p></TooltipContent>
                </Tooltip>
                <Tooltip>
                    <TooltipTrigger asChild>
                         <Button variant="ghost" size="icon" onClick={() => onThumbsDown(feedbackTarget)} className="h-7 w-7 text-red-600 hover:bg-red-100 hover:text-red-700">
                            <ThumbsDown className="h-4 w-4"/>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Suggestion is incorrect</p></TooltipContent>
                </Tooltip>
            </TooltipProvider>
        </div>
    );
}


export function IncidentDetails({ incident: initialIncident }: { incident: Incident }) {
  const { incidents, activeIncidentId, handleDeny } = useIncidents();
  const { toast } = useToast();
  const [showFeedbackFor, setShowFeedbackFor] = useState<string | null>(null);
  const [showManualFeedbackFor, setShowManualFeedbackFor] = useState<FeedbackTarget | null>(null);
  const [manualFeedback, setManualFeedback] = useState('');

  const incident = incidents.find(i => i.incident_id === initialIncident.incident_id) || initialIncident;
  
  const { source, alerts: correlatedAlerts, narrative } = useMemo(() => generateMockAlerts(incident), [incident]);
  
  const showCorrelation = incident.automation_status !== 'Pending Correlation' && incident.automation_status !== 'Correlating';

  const onDenyWithFeedback = () => {
    setShowFeedbackFor(incident.incident_id);
  }
  
  const onThumbsDown = (target: FeedbackTarget) => {
    setShowManualFeedbackFor(target);
    setManualFeedback('');
  }

  const onManualFeedbackSubmit = () => {
    toast({
        title: "Thank you for your feedback!",
        description: `Your input on the ${showManualFeedbackFor} has been recorded.`
    })
    console.log({
        incident: incident.incident_id,
        feedbackFor: showManualFeedbackFor,
        comment: manualFeedback,
    });
    setShowManualFeedbackFor(null);
    setManualFeedback('');
  }


  const onFeedbackSubmit = (reason: FeedbackReason, comment?: string) => {
    setShowFeedbackFor(null);
    handleDeny(incident, {reason, comment}, () => {
        toast({
            title: "Thank you for your feedback.",
            description: `Incident ${incident.incident_id} will be escalated.`,
        });
    });
  }

  const onFeedbackSkip = () => {
    setShowFeedbackFor(null);
    handleDeny(incident, { reason: 'Skipped'}, () => {
        toast({
            title: "Incident Escalated",
            description: `Incident ${incident.incident_id} requires manual investigation.`,
            variant: "default",
            className: 'bg-orange-100 dark:bg-orange-900/50 border-orange-300 dark:border-orange-800'
        });
    });
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-sm border-blue-200 dark:border-blue-900/60 bg-blue-50/20 dark:bg-blue-900/10">
          <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 text-blue-900 dark:text-blue-200">
                  <ShieldCheck className="h-5 w-5"/>
                  Aletheia AI Diagnosis
              </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
              <div>
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-sm">Root Cause Hypothesis</h4>
                     {incident.automation_status === 'Manual Investigation' && (
                        <ManualInvestigationFeedback onThumbsDown={onThumbsDown} feedbackTarget='hypothesis'/>
                    )}
                  </div>
                  <p className="text-muted-foreground mt-1">{incident.initial_hypothesis || "Awaiting AI correlation..."}</p>
                   {showManualFeedbackFor === 'hypothesis' && (
                      <div className="space-y-2 mt-2 animate-in fade-in-50">
                          <Textarea 
                              placeholder="What was the correct root cause?"
                              value={manualFeedback}
                              onChange={(e) => setManualFeedback(e.target.value)}
                          />
                           <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setShowManualFeedbackFor(null)}>Cancel</Button>
                            <Button size="sm" onClick={onManualFeedbackSubmit}>
                                <Send className="h-4 w-4 mr-2"/>
                                Submit
                            </Button>
                        </div>
                      </div>
                  )}
              </div>
              
              {incident.confidence_score !== null && incident.automation_status !== 'Manual Investigation' && (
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
                      <div className="flex justify-between items-center">
                        <h4 className="font-semibold text-sm">Suggested Fix</h4>
                        {incident.automation_status === 'Manual Investigation' && (
                            <ManualInvestigationFeedback onThumbsDown={onThumbsDown} feedbackTarget='fix'/>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground font-mono bg-blue-100/50 dark:bg-blue-900/30 p-2 rounded-md mt-1">{incident.suggested_fix}</p>
                      {showManualFeedbackFor === 'fix' && (
                          <div className="space-y-2 mt-2 animate-in fade-in-50">
                              <Textarea 
                                  placeholder="What was the correct fix?"
                                  value={manualFeedback}
                                  onChange={(e) => setManualFeedback(e.target.value)}
                              />
                              <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="sm" onClick={() => setShowManualFeedbackFor(null)}>Cancel</Button>
                                <Button size="sm" onClick={onManualFeedbackSubmit}>
                                    <Send className="h-4 w-4 mr-2"/>
                                    Submit
                                </Button>
                            </div>
                          </div>
                      )}
                  </div>
              )}

              {showFeedbackFor === incident.incident_id ? (
                  <FeedbackPrompt 
                      onSubmit={onFeedbackSubmit}
                      onSkip={onFeedbackSkip}
                  />
              ) : (
                  <ActionButtons 
                      incident={incident}
                      isPending={activeIncidentId === incident.incident_id}
                      onDenyWithFeedback={onDenyWithFeedback}
                  />
              )}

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
      
      {showCorrelation && (
          <Card>
              <Accordion type="single" collapsible className="w-full" defaultValue='item-1'>
              <AccordionItem value="item-1">
                  <AccordionTrigger className="px-6">
                      <div className="flex items-center gap-2">
                          <GitMerge className="h-4 w-4"/>
                          <span className="font-semibold text-base">Alert Correlation ({source})</span>
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 space-y-4">
                      <p className="text-sm text-muted-foreground italic">
                        AI Narrative: &quot;{narrative}&quot;
                      </p>
                      <div className="space-y-3 font-mono text-xs bg-slate-100 dark:bg-slate-900 p-4 rounded-md">
                          <TooltipProvider>
                              {correlatedAlerts.map(alert => (
                              <Tooltip key={alert.message}>
                                  <TooltipTrigger asChild>
                                      <div className="flex items-start gap-3 cursor-default">
                                          <span className='text-muted-foreground w-20 shrink-0'>{alert.timestamp}</span>
                                          <alert.icon className={`h-4 w-4 shrink-0 mt-0.5 ${alert.color}`} />
                                          <span className={`font-semibold w-16 shrink-0 ${alert.color}`}>{alert.level}</span>
                                          <span className="text-muted-foreground">{alert.message}</span>
                                      </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                      <p>{alert.source}: {alert.type}</p>
                                  </TooltipContent>
                              </Tooltip>
                              ))}
                          </TooltipProvider>
                      </div>
                  </AccordionContent>
              </AccordionItem>
              </Accordion>
          </Card>
      )}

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
  );
}

    