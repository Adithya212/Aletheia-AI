
"use client";

import React, { useTransition } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Incident } from "@/lib/types";
import { Wand2, ShieldQuestion, Sparkles, Loader2 } from "lucide-react";
import { StatusBadge } from "./status-badge";
import { cn, getPriorityText, timeSince } from "@/lib/utils";
import { Button } from '../ui/button';
import { useIncidents } from '@/context/incidents-context';
import { useToast } from '@/hooks/use-toast';


export function IncidentCard({ incident, onCardClick }: { incident: Incident, onCardClick?: (incident: Incident) => void }) {
  const { handleCorrelate, activeIncidentId } = useIncidents();
  const [isPending] = useTransition();
  const { toast } = useToast();

  const onCorrelateClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleCorrelate(incident, () => {
       toast({
          title: "Correlation Complete",
          description: `AI has suggested a fix for ${incident.incident_id}.`,
        });
    });
  }

  const isCorrelating = isPending && activeIncidentId === incident.incident_id;

  return (
    <Card 
        className={cn(
            "flex flex-col transition-all duration-300 cursor-pointer hover:shadow-lg hover:-translate-y-1",
            isCorrelating && "opacity-50"
        )}
        onClick={() => !isCorrelating && onCardClick?.(incident)}
    >
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="text-lg">{incident.incident_id}</CardTitle>
                <CardDescription>
                    {timeSince(new Date(incident.timestamp))}
                </CardDescription>
            </div>
            <StatusBadge status={incident.automation_status} />
        </div>
        <div className="flex items-center justify-between pt-2">
            <p className="text-sm font-semibold">{incident.service}</p>
            <p className={cn("text-sm font-bold", 
                incident.priority === 1 ? 'text-red-500' :
                incident.priority === 2 ? 'text-orange-500' :
                'text-yellow-500'
            )}>{getPriorityText(incident.priority)}</p>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="flex items-start gap-2 text-sm min-h-[40px]">
            {incident.initial_hypothesis ? <Wand2 className="h-4 w-4 text-primary shrink-0 mt-1" /> : <ShieldQuestion className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />}
            <span className="line-clamp-2 text-muted-foreground" title={incident.initial_hypothesis ?? "Awaiting correlation"}>{incident.initial_hypothesis ?? "Awaiting correlation..."}</span>
        </div>
      </CardContent>
      <CardFooter>
          {incident.automation_status === 'Pending Correlation' && (
            <Button size="sm" onClick={onCorrelateClick} className="w-full" disabled={isCorrelating}>
              {isCorrelating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Correlate
            </Button>
          )}
      </CardFooter>
    </Card>
  );
}
