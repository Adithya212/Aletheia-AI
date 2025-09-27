
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { mockLogs, type MockLog } from '@/lib/data/mock-logs';
import { ListFilter, Search, FileUp } from 'lucide-react';
import { format } from 'date-fns';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '../ui/tooltip';
import { cn } from '@/lib/utils';
import { useIncidents } from '@/context/incidents-context';

const parseQuery = (query: string): Record<string, string> => {
  const parts = query.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
  return parts.reduce((acc, part) => {
    const [key, ...valueParts] = part.split('=');
    if (key && valueParts.length) {
      const value = valueParts.join('=').replace(/"/g, '');
      const camelKey = key.replace(/_([a-z])/g, g => g[1].toUpperCase());
      acc[camelKey] = value;
    }
    return acc;
  }, {} as Record<string, string>);
};

const levelColorMap: Record<MockLog['level'], string> = {
    INFO: 'text-blue-500',
    WARN: 'text-yellow-500',
    ERROR: 'text-red-500',
    CRITICAL: 'text-red-700 font-bold',
};

export function LogQuery() {
    const [query, setQuery] = useState('level="ERROR"');
    const [submittedQuery, setSubmittedQuery] = useState('');
    const { createIncidentsFromLogs } = useIncidents();

    const filteredLogs = useMemo(() => {
        if (!submittedQuery) return [];

        try {
            const parsed = parseQuery(submittedQuery);
            const keys = Object.keys(parsed);
            if (keys.length === 0) return mockLogs.slice(0, 500);

            return mockLogs.filter(log => {
                return keys.every(key => {
                    const logValue = (log as any)[key];
                    const queryValue = parsed[key];
                    return logValue?.toString().toLowerCase().includes(queryValue.toLowerCase());
                });
            }).slice(0, 500);
        } catch (error) {
            console.error("Failed to parse query:", error);
            return [];
        }
    }, [submittedQuery]);

    const handleSearch = () => {
        setSubmittedQuery(query);
    };
    
    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    }

    const handleCreateIncidents = () => {
        createIncidentsFromLogs(filteredLogs);
    }

    return (
        <Card className="shadow-lg">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <ListFilter />
                    <CardTitle>Log Investigator</CardTitle>
                </div>
                <CardDescription>
                    Query logs using Splunk-style syntax to find relevant events and create incidents. E.g., `level="ERROR" service="payments-api"`
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex gap-2 mb-4">
                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder='index="app-logs" level="ERROR"'
                        className="font-mono"
                    />
                    <Button onClick={handleSearch} variant="outline">
                        <Search className="mr-2 h-4 w-4" />
                        Search Logs
                    </Button>
                    <Button onClick={handleCreateIncidents} disabled={filteredLogs.length === 0}>
                        <FileUp className="mr-2 h-4 w-4" />
                        Create Incidents from Query
                    </Button>
                </div>
                <ScrollArea className="h-[400px] rounded-md border bg-slate-50 dark:bg-slate-900">
                    <div className="p-4 font-mono text-xs">
                        <TooltipProvider>
                            {filteredLogs.length > 0 ? filteredLogs.map((log, index) => (
                                <Tooltip key={index}>
                                    <TooltipTrigger asChild>
                                        <div className="flex items-start gap-3 py-1 cursor-default hover:bg-slate-200 dark:hover:bg-slate-800 rounded-sm px-2">
                                            <span className='text-muted-foreground w-28 shrink-0'>{format(new Date(log.timestamp), "HH:mm:ss.SSS")}</span>
                                            <span className={cn('font-semibold w-20 shrink-0', levelColorMap[log.level])}>[{log.level}]</span>
                                            <span className="font-bold w-40 shrink-0 text-purple-500">{log.service}</span>
                                            <span className="text-muted-foreground truncate">{log.message}</span>
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent align="start" className="max-w-xl break-words">
                                        <div className="space-y-1">
                                            <p><strong>Timestamp:</strong> {log.timestamp}</p>
                                            <p><strong>Service:</strong> {log.service}</p>
                                            <p><strong>Level:</strong> {log.level}</p>
                                            <p><strong>Message:</strong> {log.message}</p>
                                            {log.errorCode && <p><strong>Error Code:</strong> {log.errorCode}</p>}
                                            {log.dependency && <p><strong>Dependency:</strong> {log.dependency}</p>}
                                            {log.cluster && <p><strong>Cluster:</strong> {log.cluster}</p>}
                                            {log.namespace && <p><strong>Namespace:</strong> {log.namespace}</p>}
                                        </div>
                                    </TooltipContent>
                                </Tooltip>
                            )) : (
                                <div className="text-center text-muted-foreground py-8">
                                    {submittedQuery ? 'No logs found matching your query.' : 'Enter a query and click "Search Logs" to begin.'}
                                </div>
                            )}
                        </TooltipProvider>
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
