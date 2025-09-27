
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { mockLogs, type MockLog } from '@/lib/data/mock-logs';
import { ListFilter, Bot } from 'lucide-react';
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

export function LogQuery() {
    const [query, setQuery] = useState('level="ERROR"');
    const { createIncidentsFromLogs, isCreatingIncidents } = useIncidents();

    const handleAnalysis = () => {
        try {
            const parsed = parseQuery(query);
            const keys = Object.keys(parsed);
            
            let filteredLogs: MockLog[];

            if (keys.length === 0) {
                filteredLogs = mockLogs.slice(0, 500);
            } else {
                 filteredLogs = mockLogs.filter(log => {
                    return keys.every(key => {
                        const logValue = (log as any)[key];
                        const queryValue = parsed[key];
                        return logValue?.toString().toLowerCase().includes(queryValue.toLowerCase());
                    });
                }).slice(0, 500);
            }

            createIncidentsFromLogs(filteredLogs);

        } catch (error) {
            console.error("Failed to parse query:", error);
        }
    };
    
    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleAnalysis();
        }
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
                <div className="flex gap-2">
                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder='index="app-logs" level="ERROR"'
                        className="font-mono"
                        disabled={isCreatingIncidents}
                    />
                    <Button onClick={handleAnalysis} disabled={isCreatingIncidents}>
                        <Bot className="mr-2 h-4 w-4" />
                        Start Analysis
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
