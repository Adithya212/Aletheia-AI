
"use client";

import React, { createContext, useContext, useState, useEffect, useTransition, useCallback } from 'react';
import { getNewIncident, runCorrelation, executeFix, escalateForManualInvestigation, resolveIncident } from '@/lib/actions';
import type { Incident, AutomationStatus } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface IncidentsContextType {
  incidents: Incident[];
  setIncidents: React.Dispatch<React.SetStateAction<Incident[]>>;
  activeIncidentId: string | null;
  selectedIncidentId: string | null;
  setSelectedIncidentId: React.Dispatch<React.SetStateAction<string | null>>;
  handleCorrelate: (incident: Incident, callback?: () => void) => void;
  handleApprove: (incident: Incident, callback?: (result: { success: boolean; message: string; }) => void) => void;
  handleDeny: (incident: Incident, feedback: { reason: string; comment?: string }, callback?: () => void) => void;
  handleResolve: (incident: Incident, callback?: () => void) => void;
}

const IncidentsContext = createContext<IncidentsContextType | undefined>(undefined);

export function IncidentsProvider({ children }: { children: React.ReactNode }) {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isPending, startTransition] = useTransition();
  const [activeIncidentId, setActiveIncidentId] = useState<string | null>(null);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);

  const { toast } = useToast();

  useEffect(() => {
    const fetchInitialIncidents = async () => {
        const initial = await Promise.all([getNewIncident(), getNewIncident(), getNewIncident(), getNewIncident(), getNewIncident()]);
        initial.forEach((inc, i) => {
            inc.timestamp = new Date(Date.now() - i * 300000).toISOString();
        });
        setIncidents(initial);
    };
    fetchInitialIncidents();
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      const newIncident = await getNewIncident();
      setIncidents((prev) => [newIncident, ...prev]);
      toast({
        title: "New Incident Detected",
        description: `Incident ${newIncident.incident_id} for service ${newIncident.service}.`,
      });
    }, 30000); // New incident every 30 seconds

    return () => clearInterval(interval);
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
