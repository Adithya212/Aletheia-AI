export type ResolutionStatus =
  | "New"
  | "Pending Correlation"
  | "Correlating"
  | "Pending Approval"
  | "Executing Fix"
  | "Resolved"
  | "Manual Investigation"
  | "Execution Failed";

export type Incident = {
  incident_id: string; // From ServiceNow or generated
  service: string;
  anomaly_sources: string; // Combined text from Datadog/Splunk
  initial_hypothesis: string | null;
  suggested_fix: string | null;
  confidence_score: number | null;
  human_approved_fix: string | null;
  resolution_status: ResolutionStatus;
  timestamp: string; // ISO string
};
