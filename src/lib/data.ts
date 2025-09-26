import type { Incident } from './types';

// This is now used as a source for historical data for the AI correlation
export const historicalIncidents: Omit<Incident, 'confidence_score' | 'resolution_history_link' | 'action_history' >[] = [
  {
    incident_id: 'INC001001',
    service: 'payments-api',
    description: 'Service thread contention due to resource exhaustion.',
    priority: 1,
    anomaly_sources:
      'High CPU utilization detected. Metric: CPU_Usage, Value: 95.8. Log errors show "Failed to acquire lock on service thread".',
    initial_hypothesis: 'Service thread contention due to resource exhaustion.',
    suggested_fix: 'Restart the payments-api service pods.',
    human_approved_fix: 'Restart the payments-api service pods.',
    automation_status: 'Resolution Applied',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    incident_id: 'INC001002',
    service: 'auth-service',
    description: 'Memory leak in the authentication service.',
    priority: 2,
    anomaly_sources:
      'High memory usage. Metric: Memory_Usage, Value: 89.2. Error logs indicate "OutOfMemoryError: Java heap space".',
    initial_hypothesis: 'Memory leak in the authentication service.',
    suggested_fix: 'Increase heap size for auth-service and profile for leaks.',
    human_approved_fix: 'Increase heap size for auth-service and profile for leaks.',
    automation_status: 'Resolution Applied',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    incident_id: 'INC001003',
    service: 'database-cluster',
    description: 'Database deadlock caused by long-running transactions.',
    priority: 1,
    anomaly_sources:
      'Database latency is high. Metric: DB_Query_Latency, Value: 2500ms. Logs show "deadlock detected".',
    initial_hypothesis: 'Database deadlock caused by long-running transactions.',
    suggested_fix: 'Identify and terminate the blocking database session.',
    human_approved_fix: 'Identify and terminate the blocking database session.',
    automation_status: 'Resolution Applied',
    timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    incident_id: 'INC001004',
    service: 'frontend-app',
    description: 'Upstream service (e.g., payments-api) is unavailable or crashing.',
    priority: 3,
    anomaly_sources:
      'High rate of 5xx errors. Metric: HTTP_5xx_Rate, Value: 15%. Logs show "upstream connect error or disconnect/reset before headers".',
    initial_hypothesis: 'Upstream service (e.g., payments-api) is unavailable or crashing.',
    suggested_fix: 'Check status of upstream services and restart if necessary.',
    human_approved_fix: 'Check status of upstream services and restart if necessary.',
    automation_status: 'Resolution Applied',
    timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
  },
];
