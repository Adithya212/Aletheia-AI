"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const recentRuns = [
    { id: "RUN001", incident: "INC001006", success: true, timestamp: new Date(Date.now() - 3.2 * 60 * 60 * 1000) },
    { id: "RUN002", incident: "INC001005", success: false, timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000) },
    { id: "RUN003", incident: "INC001004", success: true, timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
    { id: "RUN004", incident: "INC001002", success: true, timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
];


export function RunbookStatus() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Automation Status</CardTitle>
        <CardDescription>Recent runbook executions.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {recentRuns.map(run => (
            <div key={run.id} className="flex items-center">
                {run.success ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500"/>
                ) : (
                    <XCircle className="h-5 w-5 text-red-500"/>
                )}
                <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">
                        Runbook {run.id} for {run.incident}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {formatDistanceToNow(run.timestamp, { addSuffix: true })}
                    </p>
                </div>
            </div>
        ))}
      </CardContent>
    </Card>
  );
}
