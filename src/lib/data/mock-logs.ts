
export type MockLog = {
  timestamp: string;
  service: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';
  errorCode?: string;
  message: string;
  configKey?: string;
  dependencyStatus?: 'OK' | 'DEGRADED';
  cluster: 'prod' | 'staging';
  namespace: 'ns1' | 'ns2';
  index: 'app-logs' | 'infra-logs';
};

const generateLogs = (): MockLog[] => {
    const logs: MockLog[] = [];
    const services = ['payments-api', 'auth-service', 'frontend-app', 'database-cluster', 'user-profiles', 'inventory-svc'];
    const levels: MockLog['level'][] = ['INFO', 'WARN', 'ERROR', 'CRITICAL'];
    const messages = {
        INFO: [
            "Service started successfully on port 8080",
            "User logged in",
            "New configuration loaded",
            "Health check passed",
        ],
        WARN: [
            "High memory usage detected",
            "API response time degradation",
            "Dependency 'redis-cache' is degraded",
            "Configuration key 'feature-flags' is missing, using default",
        ],
        ERROR: [
            "Failed to connect to database",
            "Null pointer exception at User.java:123",
            "Upstream service returned 503",
            "Failed to write to disk",
        ],
        CRITICAL: [
            "Service shutting down due to unrecoverable error",
            "Security breach attempt detected",
            "Data corruption in table 'users'",
        ],
    };
    const errorCodes = ['DB-CONN-FAIL', 'NPE-001', 'HTTP-503', 'IO-ERROR', 'SEC-BREACH', 'DATA-CORRUPT'];

    for (let i = 0; i < 200; i++) {
        const level = levels[Math.floor(Math.random() * levels.length)];
        const service = services[Math.floor(Math.random() * services.length)];
        const messageTemplates = messages[level];
        const message = messageTemplates[Math.floor(Math.random() * messageTemplates.length)];
        const timestamp = new Date(Date.now() - i * 60000 * Math.random()).toISOString();

        const log: MockLog = {
            timestamp,
            service,
            level,
            message: `${message} (traceId: ${Math.random().toString(36).substring(2, 10)})`,
            cluster: Math.random() > 0.3 ? 'prod' : 'staging',
            namespace: Math.random() > 0.5 ? 'ns1' : 'ns2',
            index: service.includes('database') ? 'infra-logs' : 'app-logs',
        };

        if (level === 'ERROR' || level === 'CRITICAL') {
            log.errorCode = errorCodes[Math.floor(Math.random() * errorCodes.length)];
        }
        if (level === 'WARN' && message.includes('Dependency')) {
            log.dependencyStatus = 'DEGRADED';
        }
        if (level === 'WARN' && message.includes('Configuration')) {
            log.configKey = 'feature-flags';
        }

        logs.push(log);
    }
    return logs;
};

export const mockLogs: MockLog[] = generateLogs();
