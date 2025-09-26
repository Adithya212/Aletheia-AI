export type AutomationStatus =
  | "Pending Correlation"
  | "Correlating"
  | "Awaiting Approval"
  | "Approval Granted"
  | "Runbook Executing"
  | "Resolution Applied" // Kept for legacy, new flow uses Under Verification -> Resolved
  | "Under Verification"
  | "Resolved"
  | "Manual Investigation"
  | "Runbook Failed";

export const allStatuses: AutomationStatus[] = [
  "Pending Correlation",
  "Correlating",
  "Awaiting Approval",
  "Approval Granted",
  "Runbook Executing",
  "Resolution Applied",
  "Under Verification",
  "Resolved",
  "Manual Investigation",
  "Runbook Failed"
];

export type ActionHistoryItem = {
  action: string;
  timestamp: string;
  details: string;
};

export type Incident = {
  incident_id: string; // From ServiceNow
  service: string;
  description: string; // Short description from ServiceNow
  priority: number; // 1 (Critical) to 4 (Low)
  anomaly_sources: string; // Combined text from Datadog/Splunk
  initial_hypothesis: string | null;
  suggested_fix: string | null;
  confidence_score: number | null;
  human_approved_fix: string | null;
  automation_status: AutomationStatus;
  timestamp: string; // ISO string
  resolution_history_link: string | null;
  action_history: ActionHistoryItem[];
};


export type IncidentResolutionFeedback = {
    feedback_id: string;
    incident_id: string;
    feedback_type: 'thumbs-up' | 'neutral' | 'thumbs-down';
    operator_comment?: string;
    model_prediction: string | null;
    outcome: 'Success' | 'Failure' | 'Denied' | 'Escalated';
    model_confidence_score: number | null;
    runbook_execution_status: 'Success' | 'Failure' | 'Denied' | 'N/A';
    operator_approval: boolean;
    timestamp: string;
    user_id: string; // Mocked for now
    escalation_flag: boolean;
    automation_version: string; // Mocked for now
};
