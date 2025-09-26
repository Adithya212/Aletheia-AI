"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";

export function IncidentCorrelationGraph() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Incident Correlation</CardTitle>
        <CardDescription>
          Visual representation of correlated alerts.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center p-4 bg-muted/30 rounded-lg">
            <Image 
                src="https://picsum.photos/seed/graph/600/400" 
                alt="Incident Correlation Graph" 
                width={600} 
                height={400} 
                className="rounded-md"
                data-ai-hint="node graph"
            />
        </div>
      </CardContent>
    </Card>
  );
}
