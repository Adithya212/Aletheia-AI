import type { Incident } from './types';

export const historicalIncidents: Omit<Incident, 'confidence_score'>[] = [
  {
    incident_id: 'INC001001',
    service: 'payments-api',
    anomaly_sources:
      'High CPU utilization detected. Metric: CPU_Usage, Value: 95.8. Log errors show "Failed to acquire lock on service thread".',
    initial_hypothesis: 'Service thread contention due to resource exhaustion.',
    suggested_fix: 'Restart the payments-api service pods.',
    human_approved_fix: 'Restart the payments-api service pods.',
    resolution_status: 'Resolved',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    incident_id: 'INC001002',
    service: 'auth-service',
    anomaly_sources:
      'High memory usage. Metric: Memory_Usage, Value: 89.2. Error logs indicate "OutOfMemoryError: Java heap space".',
    initial_hypothesis: 'Memory leak in the authentication service.',
    suggested_fix: 'Increase heap size for auth-service and profile for leaks.',
    human_approved_fix: 'Increase heap size for auth-service and profile for leaks.',
    resolution_status: 'Resolved',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    incident_id: 'INC001003',
    service: 'database-cluster',
    anomaly_sources:
      'Database latency is high. Metric: DB_Query_Latency, Value: 2500ms. Logs show "deadlock detected".',
    initial_hypothesis: 'Database deadlock caused by long-running transactions.',
    suggested_fix: 'Identify and terminate the blocking database session.',
    human_approved_fix: 'Identify and terminate the blocking database session.',
    resolution_status: 'Resolved',
    timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    incident_id: 'INC001004',
    service: 'frontend-app',
    anomaly_sources:
      'High rate of 5xx errors. Metric: HTTP_5xx_Rate, Value: 15%. Logs show "upstream connect error or disconnect/reset before headers".',
    initial_hypothesis: 'Upstream service (e.g., payments-api) is unavailable or crashing.',
    suggested_fix: 'Check status of upstream services and restart if necessary.',
    human_approved_fix: 'Check status of upstream services and restart if necessary.',
    resolution_status: 'Resolved',
    timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const initialIncidents: Incident[] = [
  {
    incident_id: `INC${Math.floor(1000000 + Math.random() * 9000000)}`,
    service: 'payments-api',
    anomaly_sources: 'Datadog: { "metric": "CPU_Usage", "value": 92.5, "service": "payments-api" } Splunk: { "log_level": "ERROR", "message": "Failed to acquire lock on service thread", "service": "payments-api" }',
    initial_hypothesis: null,
    suggested_fix: null,
    confidence_score: null,
    human_approved_fix: null,
    resolution_status: 'Pending Correlation',
    timestamp: new Date().toISOString(),
  },
  {
    incident_id: 'INC001005',
    service: 'database-cluster',
    anomaly_sources: 'DB_Query_Latency at 2800ms. Multiple logs show "deadlock detected".',
    initial_hypothesis: 'Database deadlock from long-running transactions.',
    suggested_fix: 'Identify and terminate the blocking database session.',
    confidence_score: 0.92,
    human_approved_fix: null,
    resolution_status: 'Pending Approval',
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    incident_id: 'INC001006',
    service: 'auth-service',
    anomaly_sources: '50% of pods reporting OutOfMemoryError in logs.',
    initial_hypothesis: 'Possible memory leak in auth-service.',
    suggested_fix: 'Roll back recent deployment of auth-service.',
    confidence_score: 0.78,
    human_approved_fix: 'Roll back recent deployment of auth-service.',
    resolution_status: 'Resolved',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
];
