
export type MockLog = {
  timestamp: string;
  service: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';
  errorCode?: string;
  message: string;
  configKey?: string;
  dependency?: string;
  dependencyStatus?: 'OK' | 'DEGRADED' | 'FAILED';
  cluster: 'prod' | 'staging';
  namespace: 'ns1' | 'ns2' | 'default';
  index: 'app-logs' | 'infra-logs' | 'api-gateway-logs';
};

const generateComplexScenarioLogs = (): MockLog[] => {
    const logs: MockLog[] = [];
    const now = Date.now();
    const traceId = `trace-${Math.random().toString(36).substring(2, 10)}`;

    // --- Scenario Start: Stripe API begins to fail ---
    logs.push({
        timestamp: new Date(now - 15 * 60000).toISOString(),
        service: 'payments-api',
        level: 'WARN',
        message: `Stripe API latency has increased to 1200ms. traceId: ${traceId}`,
        dependency: 'Stripe Payments',
        dependencyStatus: 'DEGRADED',
        cluster: 'prod', namespace: 'ns1', index: 'app-logs'
    });

    logs.push({
        timestamp: new Date(now - 14 * 60000).toISOString(),
        service: 'payments-api',
        level: 'ERROR',
        errorCode: 'EXT-API-503',
        message: `Failed to process payment. Stripe API returned status 503. traceId: ${traceId}`,
        dependency: 'Stripe Payments',
        dependencyStatus: 'FAILED',
        cluster: 'prod', namespace: 'ns1', index: 'app-logs'
    });

    logs.push({
        timestamp: new Date(now - 13.5 * 60000).toISOString(),
        service: 'frontend-app',
        level: 'ERROR',
        errorCode: 'PMT-PROC-FAIL',
        message: `Checkout failed for user 'user123'. Upstream payments-api returned 500. traceId: ${traceId}`,
        dependency: 'payments-api',
        dependencyStatus: 'FAILED',
        cluster: 'prod', namespace: 'default', index: 'app-logs'
    });

    // --- Compounding Issue: AWS KMS key access fails ---
    logs.push({
        timestamp: new Date(now - 13 * 60000).toISOString(),
        service: 'auth-service',
        level: 'CRITICAL',
        errorCode: 'AWS-KMS-AccessDenied',
        message: "Failed to decrypt secrets for JWT signing. AccessDeniedException for KMS key 'alias/auth-secrets'.",
        dependency: 'AWS KMS',
        dependencyStatus: 'FAILED',
        cluster: 'prod', namespace: 'ns2', index: 'infra-logs'
    });

    logs.push({
        timestamp: new Date(now - 12 * 60000).toISOString(),
        service: 'auth-service',
        level: 'ERROR',
        errorCode: 'JWT-SIGN-FAIL',
        message: "Cannot sign new user tokens due to unavailable signing key.",
        cluster: 'prod', namespace: 'ns2', index: 'app-logs'
    });
    
    logs.push({
        timestamp: new Date(now - 11.5 * 60000).toISOString(),
        service: 'frontend-app',
        level: 'ERROR',
        errorCode: 'AUTH-FAIL',
        message: "Login failed for user 'new-user@example.com'. Upstream auth-service returned 500.",
        dependency: 'auth-service',
        dependencyStatus: 'FAILED',
        cluster: 'prod', namespace: 'default', index: 'app-logs'
    });
    
    // --- More generic logs to add noise ---
    const services = ['user-profiles', 'inventory-svc', 'api-gateway'];
    for (let i = 0; i < 50; i++) {
        const service = services[Math.floor(Math.random() * services.length)];
        logs.push({
            timestamp: new Date(now - (10 + Math.random() * 20) * 60000).toISOString(),
            service,
            level: 'INFO',
            message: `Health check OK for service ${service}`,
            cluster: 'prod',
            namespace: 'default',
            index: 'app-logs',
        });
    }

    logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return logs;
};


const generateGenericLogs = (): MockLog[] => {
    const logs: MockLog[] = [];
    const services = ['payments-api', 'auth-service', 'frontend-app', 'database-cluster', 'user-profiles', 'inventory-svc'];
    const levels: MockLog['level'][] = ['INFO', 'WARN', 'ERROR'];

    for (let i = 0; i < 150; i++) {
        const level = levels[Math.floor(Math.random() * levels.length)];
        const service = services[Math.floor(Math.random() * services.length)];
        const timestamp = new Date(Date.now() - (i + 15) * 60000 * Math.random()).toISOString();

        const log: MockLog = {
            timestamp,
            service,
            level,
            message: `Generic log message for ${service} of level ${level}.`,
            cluster: Math.random() > 0.3 ? 'prod' : 'staging',
            namespace: Math.random() > 0.5 ? 'ns1' : 'ns2',
            index: service.includes('database') ? 'infra-logs' : 'app-logs',
        };

        logs.push(log);
    }
    return logs;
};

export const mockLogs: MockLog[] = [...generateComplexScenarioLogs(), ...generateGenericLogs()];
