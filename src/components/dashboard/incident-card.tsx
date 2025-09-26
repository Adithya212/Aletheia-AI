
"use client";

import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Incident } from "@/lib/types";
import { Wand2, ShieldQuestion } from "lucide-react";
import { StatusBadge } from "./status-badge";
import { cn, getPriorityText, timeSince } from "@/lib/utils";


export function IncidentCard({ incident, onCardClick }: { incident: Incident, onCardClick?: (incident: Incident) => void }) {

  return (
    <Card 
        className={cn(
            "flex flex-col transition-all duration-300 cursor-pointer hover:shadow-lg hover:-translate-y-1"
        )}
        onClick={() => onCardClick?.(incident)}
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
          {/* Footer can be used for summary stats if needed later */}
      </CardFooter>
    </Card>
  );
}
