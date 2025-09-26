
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
} from "lucide-react";
import React, { useMemo } from "react";
import { StatusBadge } from "./status-badge";
import { cn } from "@/lib/utils";
import Link from 'next/link';
import { useRouter } from "next/navigation";


export function IncidentTable({ title = "Live Incidents", description = "Top 5 highest severity incidents requiring attention." }: { title?: string, description?: string }) {
  const { incidents, setSelectedIncidentId } = useIncidents();
  const router = useRouter();

  const handleRowClick = (incidentId: string) => {
    setSelectedIncidentId(incidentId);
    router.push('/incidents');
  };
  
  const highPriorityIncidents = useMemo(() => {
    return incidents
      .filter(inc => (inc.priority === 1 || inc.priority === 2) && inc.automation_status !== 'Resolution Applied')
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);
  }, [incidents]);

  return (
    <Card className="shadow-lg h-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>
            {description}
          </CardDescription>
        </div>
        <Button asChild variant="outline" size="sm">
            <Link href="/incidents">
            View All
            <ExternalLink className="ml-2 h-4 w-4" />
            </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Incident ID</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Hypothesis</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {highPriorityIncidents.map((incident) => (
                <TableRow
                  key={incident.incident_id}
                  className="transition-colors cursor-pointer"
                  onClick={() => handleRowClick(incident.incident_id)}
                >
                  <TableCell className="font-medium">
                      <div className="font-medium">{incident.incident_id}</div>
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
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
