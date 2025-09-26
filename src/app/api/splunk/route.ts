import { NextResponse } from 'next/server';

const possibleIncidents = [
    { 
        service: 'payments-api', 
        description: 'High CPU utilization detected.',
        priority: 1,
        raw: 'Splunk: { "source": "kube:pod:payments-api-xyz", "log_level": "ERROR", "message": "CPU throttling at 95%, container limit reached" }'
    },
    { 
        service: 'auth-service', 
        description: 'High memory usage.',
        priority: 2,
        raw: 'Splunk: { "source": "kube:pod:auth-service-abc", "log_level": "WARN", "message": "Memory usage at 89%, approaching heap limit" }'
    },
    { 
        service: 'frontend-app', 
        description: 'High rate of 5xx errors.',
        priority: 1,
        raw: 'Splunk: { "source": "ingress-controller", "log_level": "ERROR", "message": "Upstream service frontend-app returned 503" }'
    },
    { 
        service: 'database-cluster', 
        description: 'Database latency is high.',
        priority: 2,
        raw: 'Splunk: { "source": "postgres-1", "log_level": "ERROR", "message": "Query execution time exceeded 3000ms" }'
    },
];

export async function GET() {
  const incident = possibleIncidents[Math.floor(Math.random() * possibleIncidents.length)];
  return NextResponse.json(incident);
}
