
"use client";

import React, { createContext, useContext, useState, useTransition, useCallback } from 'react';
import { runCorrelation, executeFix, escalateForManualInvestigation, resolveIncident, createIncidentFromLog } from '@/lib/actions';
import type { Incident, AutomationStatus } from '@/lib/types';
import type { MockLog } from '@/lib/data/mock-logs';
import { useToast } from '@/hooks/use-toast';

interface IncidentsContextType {
  incidents: Incident[];
  setIncidents: React.Dispatch<React.SetStateAction<Incident[]>>;
  activeIncidentId: string | null;
  selectedIncidentId: string | null;
  setSelectedIncidentId: React.Dispatch<React.SetStateAction<string | null>>;
  createIncidentsFromLogs: (logs: MockLog[]) => void;
  isCreatingIncidents: boolean;
  handleCorrelate: (incident: Incident, callback?: () => void) => void;
  handleApprove: (incident: Incident, callback?: (result: { success: boolean; message: string; }) => void) => void;
  handleDeny: (incident: Incident, feedback: { reason:string; comment?: string }, callback?: () => void) => void;
  handleResolve: (incident: Incident, callback?: () => void) => void;
}

const IncidentsContext = createContext<IncidentsContextType | undefined>(undefined);

export function IncidentsProvider({ children }: { children: React.ReactNode }) {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isPending, startTransition] = useTransition();
  const [isCreatingIncidents, setIsCreatingIncidents] = useState(false);
  const [activeIncidentId, setActiveIncidentId] = useState<string | null>(null);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);

  const { toast } = useToast();
  
  const createIncidentsFromLogs = useCallback((logs: MockLog[]) => {
    setIsCreatingIncidents(true);
    startTransition(async () => {
        // Clear old incidents when starting a new analysis
        setIncidents([]);

        const newIncidents: Incident[] = [];
        // Use a Set to track processed log messages to avoid duplicates from a single query
        const processedMessages = new Set<string>();

        let incidentCount = 0;
        for (const log of logs) {
            if (processedMessages.has(log.message)) {
                continue;
            }

            const newIncident = await createIncidentFromLog(log);
            incidentCount++;

            // SCENARIO INJECTION:
            // First incident: Standard runbook flow
            if (incidentCount === 1) {
                // This is the default, no changes needed. It will go to "Pending Correlation".
            } 
            // Second incident: Hypothesis flow
            else if (incidentCount === 2) {
                newIncident.automation_status = "Manual Investigation";
                newIncident.initial_hypothesis = "The high rate of 503 errors from the payments-api, combined with logs showing timeouts to the external Stripe gateway, suggests a recent change or an external outage is the root cause.";
                newIncident.suggested_fix = "1. Check Stripe's official status page for any ongoing incidents. 2. Review recent commits to the payments-api service for changes related to Stripe integration. 3. Escalate to the on-call engineer for the payments team to verify API credentials and connectivity.";
                newIncident.confidence_score = 0.85; // Provide a confidence score, but it won't be displayed in the UI for this state.
            }

            newIncidents.push(newIncident);
            processedMessages.add(log.message);
        }
        
        if (newIncidents.length > 0) {
            setIncidents(newIncidents);
            toast({
                title: `${newIncidents.length} New Incident(s) Created`,
                description: `Created from your log query, demonstrating different AI analysis scenarios.`,
            });
        } else if (logs.length > 0) {
            toast({
                title: "No New Incidents Created",
                description: "Incidents for the queried logs may already exist or query returned no results.",
            });
        } else {
             toast({
                title: "No Logs Found",
                description: "Your query did not return any logs to create incidents from.",
            });
        }
        setIsCreatingIncidents(false);
    });
  }, [toast]);

  const updateIncidentStatus = useCallback(
    (id: string, status: AutomationStatus, data?: Partial<Incident>) => {
      setIncidents(prev =>
        prev.map(inc =>
          inc.incident_id === id ? { ...inc, automation_status: status, ...data, action_history: data?.action_history ? [...inc.action_history, ...data.action_history] : inc.action_history } : inc
        )
      );
    },
    []
  );

  const handleAction = useCallback(
    (id: string, action: () => Promise<any>, onComplete?: (result?: any) => void) => {
      setActiveIncidentId(id);
      startTransition(async () => {
        try {
          const result = await action();
          onComplete?.(result);
        } catch (error) {
          console.error("Action failed", error);
          toast({
            variant: "destructive",
            title: "An error occurred",
            description: "Could not complete the requested action.",
          });
        } finally {
          setActiveIncidentId(null);
        }
      });
    },
    [toast]
  );
  
  const handleCorrelate = useCallback(
    (incident: Incident, callback?: () => void) => {
      handleAction(incident.incident_id, async () => {
        updateIncidentStatus(incident.incident_id, "Correlating");
        const result = await runCorrelation(incident);
        updateIncidentStatus(incident.incident_id, "Awaiting Approval", result);
        return result;
      }, callback);
    },
    [handleAction, updateIncidentStatus]
  );

  const handleApprove = useCallback(
    (incident: Incident, callback?: (result: { success: boolean; message: string; }) => void) => {
      handleAction(incident.incident_id, async () => {
        if (!incident.suggested_fix) return;
        updateIncidentStatus(incident.incident_id, "Runbook Executing");
        const result = await executeFix(
          incident.incident_id,
          incident.suggested_fix,
          incident
        );
        updateIncidentStatus(incident.incident_id, result.success ? "Under Verification" : "Runbook Failed", { action_history: result.action_history });
        return result;
      }, callback);
    },
    [handleAction, updateIncidentStatus]
  );

  const handleDeny = useCallback(
    (incident: Incident, feedback: { reason: string; comment?: string }, callback?: () => void) => {
      handleAction(incident.incident_id, async () => {
        const result = await escalateForManualInvestigation(incident, feedback);
        updateIncidentStatus(incident.incident_id, "Manual Investigation", { action_history: result.action_history });
        return result;
      }, callback);
    },
    [handleAction, updateIncidentStatus]
  );

  const handleResolve = useCallback(
      (incident: Incident, callback?: () => void) => {
          handleAction(incident.incident_id, async () => {
              const result = await resolveIncident(incident);
              updateIncidentStatus(incident.incident_id, "Resolved", { action_history: result.action_history });
              return result;
          }, callback);
      },
      [handleAction, updateIncidentStatus]
  );

  return (
    <IncidentsContext.Provider value={{ 
        incidents, 
        setIncidents, 
        activeIncidentId, 
        selectedIncidentId,
        setSelectedIncidentId,
        createIncidentsFromLogs,
        isCreatingIncidents,
        handleCorrelate,
        handleApprove,
        handleDeny,
        handleResolve
    }}>
      {children}
    </IncidentsContext.Provider>
  );
}

export function useIncidents() {
  const context = useContext(IncidentsContext);
  if (context === undefined) {
    throw new Error('useIncidents must be used within an IncidentsProvider');
  }
  return context;
}
