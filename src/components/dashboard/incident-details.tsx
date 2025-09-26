"use client";

import type { Incident } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getPriorityText } from "@/lib/utils";
import { format } from "date-fns";
import { FileText, Link, History, ShieldCheck, FileWarning, ScrollText } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";
import { Progress } from "../ui/progress";


export function IncidentDetails({ incident }: { incident: Incident }) {
  return (
    <div className="bg-muted/30 dark:bg-muted/20 p-4 rounded-lg">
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
             
             <div>
                <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-sm">Confidence Score</h4>
                    <span className="font-bold text-blue-800 dark:text-blue-300">{(incident.confidence_score * 100).toFixed(0)}%</span>
                </div>
                <Progress value={incident.confidence_score * 100} className="w-full h-2 mt-2" />
             </div>

             <div>
                <h4 className="font-semibold text-sm">Suggested Fix</h4>
                <p className="text-sm text-muted-foreground font-mono bg-blue-100/50 dark:bg-blue-900/30 p-2 rounded-md mt-1">{incident.suggested_fix || "Not available"}</p>
             </div>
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

    