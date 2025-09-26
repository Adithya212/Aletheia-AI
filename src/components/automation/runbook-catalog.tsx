"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { PlayCircle } from "lucide-react";

const runbooks = [
  { id: 'RBT-401', name: 'Restart Service Pods', description: 'Performs a rolling restart of the specified service pods in Kubernetes.', service: 'payments-api' },
  { id: 'RBT-402', name: 'Increase Heap Size', description: 'Increases the JVM heap size for a Java-based service.', service: 'auth-service' },
  { id: 'RBT-403', name: 'Terminate Blocking Session', description: 'Identifies and terminates a blocking database session.', service: 'database-cluster' },
  { id: 'RBT-404', name: 'Rollback Deployment', description: 'Rolls back the latest deployment for a given service.', service: 'any' },
  { id: 'RBT-405', name: 'Clear Service Cache', description: 'Clears the in-memory cache for a specified service.', service: 'any' },
];

export function RunbookCatalog() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Runbook Catalog</CardTitle>
        <CardDescription>Predefined automation scripts available for execution.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {runbooks.map((runbook) => (
              <TableRow key={runbook.id}>
                <TableCell className="font-mono">{runbook.id}</TableCell>
                <TableCell className="font-medium">{runbook.name}</TableCell>
                <TableCell className="text-muted-foreground">{runbook.description}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm">
                    <PlayCircle className="mr-2 h-4 w-4" />
                    Run
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
