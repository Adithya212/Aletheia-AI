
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
import { useIncidents } from "@/context/incidents-context";
import {
  Wand2,
  ExternalLink,
  ShieldQuestion,
  Loader2,
} from "lucide-react";
import React, { useMemo } from "react";
import { StatusBadge } from "./status-badge";
import type { AutomationStatus } from "@/lib/types";
import Link from 'next/link';
import { useRouter } from "next/navigation";
import { cn, getPriorityText, timeSince } from "@/lib/utils";


export function IncidentTable({ 
    title = "Live Incidents", 
    description, 
    statusFilter,
    isPaginated = true,
    emptyMessage,
}: { 
    title?: string, 
    description?: string, 
    statusFilter?: AutomationStatus,
    isPaginated?: boolean,
    emptyMessage?: string,
}) {
  const { incidents, setSelectedIncidentId, isCreatingIncidents } = useIncidents();
  const router = useRouter();

  const handleRowClick = (incidentId: string) => {
    setSelectedIncidentId(incidentId);
    router.push('/incidents');
  };
  
  const filteredIncidents = useMemo(() => {
    let filtered = incidents;
    if (statusFilter) {
        filtered = incidents.filter(inc => inc.automation_status === statusFilter)
    } else {
        // Default filter for the main "Live Incidents" table
        filtered = incidents.filter(inc => 
            inc.automation_status !== 'Resolved' && 
            inc.automation_status !== 'Under Verification' &&
            inc.automation_status !== 'Manual Investigation'
        );
    }
    
    return filtered
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, isPaginated ? undefined : 5);
  }, [incidents, statusFilter, isPaginated]);

  const showViewAll = isPaginated === false && filteredIncidents.length > 0;

  return (
    <Card className="shadow-lg h-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {showViewAll && (
          <Button asChild variant="outline" size="sm">
              <Link href="/incidents">
              View All
              <ExternalLink className="ml-2 h-4 w-4" />
              </Link>
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px]">Incident ID</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Hypothesis</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isCreatingIncidents && !statusFilter ? (
                 <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        <div className="flex justify-center items-center gap-2">
                           <Loader2 className="h-5 w-5 animate-spin" />
                           <span>Analyzing logs and creating incidents...</span>
                        </div>
                    </TableCell>
                </TableRow>
              ) : filteredIncidents.length > 0 ? filteredIncidents.map((incident) => (
                <TableRow
                  key={incident.incident_id}
                  className="transition-colors cursor-pointer"
                  onClick={() => handleRowClick(incident.incident_id)}
                >
                  <TableCell>
                      <div className="font-medium">{incident.incident_id}</div>
                      <div className="text-xs text-muted-foreground">{timeSince(new Date(incident.timestamp))}</div>
                       <div className={cn("text-xs font-bold", 
                            incident.priority === 1 ? 'text-red-500' :
                            incident.priority === 2 ? 'text-orange-500' :
                            'text-yellow-500'
                        )}>{getPriorityText(incident.priority)}</div>
                  </TableCell>
                  <TableCell>{incident.service}</TableCell>
                  <TableCell className="max-w-xs truncate">
                    <div className="flex items-center gap-2">
                        {incident.initial_hypothesis ? <Wand2 className="h-4 w-4 text-primary shrink-0" /> : <ShieldQuestion className="h-4 w-4 text-muted-foreground shrink-0" />}
                        <span title={incident.initial_hypothesis ?? "Awaiting correlation"}>{incident.initial_hypothesis ?? "Awaiting correlation..."}</span>
                    </div>
                  </TableCell>
                   <TableCell>
                    <StatusBadge status={incident.automation_status} />
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        {emptyMessage || "No incidents to display for this filter."}
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
