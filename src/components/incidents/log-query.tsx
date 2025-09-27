
"use client";

import React, { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, ListFilter, AlertCircle } from 'lucide-react';
import { mockLogs, type MockLog } from '@/lib/data/mock-logs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"


const levelColorMap: Record<MockLog['level'], string> = {
    INFO: 'text-blue-500',
    WARN: 'text-yellow-500',
    ERROR: 'text-red-500',
    CRITICAL: 'text-red-700 font-bold',
}

export function LogQuery() {
    const [query, setQuery] = useState('index="app-logs" level="ERROR"');
    const [submittedQuery, setSubmittedQuery] = useState(query);
    const [error, setError] = useState<string | null>(null);

    const parseQuery = (q: string): Record<string, string> => {
        const filters: Record<string, string> = {};
        const regex = /(\w+)\s*=\s*"([^"]+)"/g;
        let match;
        while ((match = regex.exec(q)) !== null) {
            filters[match[1]] = match[2];
        }
        return filters;
    };
    
    const filteredLogs = useMemo(() => {
        try {
            const filters = parseQuery(submittedQuery);
            const filtered = mockLogs.filter(log => {
                return Object.entries(filters).every(([key, value]) => {
                    const logValue = log[key as keyof MockLog];
                    if (logValue === undefined) return false;
                    return String(logValue).toLowerCase().includes(value.toLowerCase());
                });
            });
            setError(null);
            return filtered.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        } catch(e) {
            setError("Invalid query syntax. Use key=\"value\" format.");
            return [];
        }
    }, [submittedQuery]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmittedQuery(query);
    }
    
    return (
        <div className="shadow-lg rounded-lg border bg-card text-card-foreground">
            <div className="flex flex-col space-y-1.5 p-6">
                <div className="flex items-center gap-2">
                    <ListFilter />
                    <h2 className="text-2xl font-semibold leading-none tracking-tight">Log Investigator</h2>
                </div>
                <p className="text-sm text-muted-foreground">
                    Query synthetic log data using Splunk-style search terms. (e.g., service="auth-service" level="WARN")
                </p>
            </div>
            <div className="p-6 pt-0">
                <form onSubmit={handleSubmit} className="flex items-center gap-2 mb-4">
                    <div className="relative flex-grow">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="index=\"app-logs\" service=\"payments-api\"..."
                            className="pl-8"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                    <Button type="submit">Search Logs</Button>
                </form>

                {error && (
                    <div className="text-red-500 text-sm flex items-center gap-2 p-2 bg-red-50 dark:bg-red-900/20 rounded-md">
                        <AlertCircle className="h-4 w-4" /> {error}
                    </div>
                )}
                
                <p className="text-xs text-muted-foreground mb-2">Showing {filteredLogs.length} of {mockLogs.length} logs for query: <span className="font-mono">{submittedQuery}</span></p>

                <ScrollArea className="h-96 w-full rounded-md border">
                    <div className="p-4 font-mono text-xs">
                        {filteredLogs.length > 0 ? (
                             <TooltipProvider>
                                {filteredLogs.map((log, i) => (
                                    <Tooltip key={i} delayDuration={300}>
                                        <TooltipTrigger asChild>
                                        <div className="flex items-start gap-3 p-1 rounded hover:bg-muted/50 cursor-default">
                                            <span className="text-muted-foreground w-28 shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</span>
                                            <span className={cn("font-semibold w-16 shrink-0", levelColorMap[log.level])}>{log.level}</span>
                                            <span className="font-semibold text-primary w-40 shrink-0">{log.service}</span>
                                            <span className="text-muted-foreground truncate">{log.message}</span>
                                        </div>
                                        </TooltipTrigger>
                                        <TooltipContent side="top" align="start" className="max-w-lg font-sans">
                                            <div className="space-y-1 p-1">
                                                <p><span className="font-semibold">Timestamp:</span> {new Date(log.timestamp).toISOString()}</p>
                                                <p><span className="font-semibold">Service:</span> {log.service}</p>
                                                <p><span className="font-semibold">Message:</span> {log.message}</p>
                                                {log.errorCode && <p><span className="font-semibold">Error Code:</span> {log.errorCode}</p>}
                                                <p><span className="font-semibold">Cluster:</span> {log.cluster}</p>
                                                <p><span className="font-semibold">Namespace:</span> {log.namespace}</p>
                                            </div>
                                        </TooltipContent>
                                    </Tooltip>
                                ))}
                            </TooltipProvider>
                        ) : (
                            <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                                No logs found for your query.
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </div>
        </div>
    );
}
