
'use server';

import { suggestRootCause } from '@/ai/flows/suggest-root-cause';
import { historicalIncidents } from '@/lib/data';
import type { Incident, ActionHistoryItem, IncidentResolutionFeedback } from '@/lib/types';
import type { MockLog } from '@/lib/data/mock-logs';
import { revalidatePath } from 'next/cache';

// Helper function to simulate network delay
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-production-url.com' // Replace with your actual production URL
  : 'http://localhost:9002'; // Next.js dev server port

async function logAuditEvent(feedback: Omit<IncidentResolutionFeedback, 'feedback_id' | 'user_id' | 'automation_version'>) {
    try {
        const feedbackData: IncidentResolutionFeedback = {
            ...feedback,
            feedback_id: `feedback_${new Date().getTime()}`,
            user_id: 'operator_1', // Mocked user
            automation_version: 'v0.1.0' // Mocked version
        };

        await fetch(`${BASE_URL}/api/audit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(feedbackData),
        });
    } catch (error) {
        console.error(`Failed to log audit event for incident ${feedback.incident_id}:`, error);
    }
}

export async function createIncidentFromLog(log: MockLog): Promise<Incident> {
  const description = log.message.length > 80 ? log.message.substring(0, 80) + '...' : log.message;
  const priority = log.level === 'CRITICAL' ? 1 : log.level === 'ERROR' ? 2 : 3;

  const snowResponse = await fetch(`${BASE_URL}/api/servicenow`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      description: description,
      service: log.service,
      priority: priority,
    }),
  });
  if (!snowResponse.ok) throw new Error(`ServiceNow API failed: ${snowResponse.statusText}`);
  const snowData = await snowResponse.json();

  return {
    incident_id: snowData.incident_id,
    service: log.service,
    description: description,
    priority: priority,
    anomaly_sources: JSON.stringify(log, null, 2),
    initial_hypothesis: null,
    suggested_fix: null,
    confidence_score: null,
    human_approved_fix: null,
    automation_status: 'Pending Correlation',
    timestamp: new Date().toISOString(),
    resolution_history_link: null,
    action_history: [{
      action: "Incident Created",
      timestamp: new Date().toISOString(),
      details: `Created from log query with ID ${snowData.incident_id}`
    }]
  };
}


export async function getNewIncident(): Promise<Incident> {
  try {
    const splunkResponse = await fetch(`${BASE_URL}/api/splunk`);
    if (!splunkResponse.ok) throw new Error(`Splunk API failed: ${splunkResponse.statusText}`);
    const splunkData = await splunkResponse.json();

    const snowResponse = await fetch(`${BASE_URL}/api/servicenow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        description: splunkData.description,
        service: splunkData.service,
        priority: splunkData.priority,
      }),
    });
    if (!snowResponse.ok) throw new Error(`ServiceNow API failed: ${snowResponse.statusText}`);
    const snowData = await snowResponse.json();
    
    return {
      incident_id: snowData.incident_id,
      service: snowData.service,
      description: snowData.description,
      priority: snowData.priority,
      anomaly_sources: splunkData.raw,
      initial_hypothesis: null,
      suggested_fix: null,
      confidence_score: null,
      human_approved_fix: null,
      automation_status: 'Pending Correlation',
      timestamp: new Date().toISOString(),
      resolution_history_link: null,
      action_history: [{
        action: "Incident Created",
        timestamp: new Date().toISOString(),
        details: `Created in ServiceNow with ID ${snowData.incident_id}`
      }]
    };
  } catch(error) {
     console.error("Failed to create new incident:", error);
     // Return a fallback incident
     const randomId = `INC${Math.floor(1000000 + Math.random() * 9000000)}`;
     return {
        incident_id: randomId,
        service: 'fallback-service',
        description: 'Failed to fetch new incident from mock APIs.',
        priority: 2,
        anomaly_sources: 'Error fetching from /api/splunk',
        initial_hypothesis: null,
        suggested_fix: null,
        confidence_score: null,
        human_approved_fix: null,
        automation_status: 'Pending Correlation',
        timestamp: new Date().toISOString(),
        resolution_history_link: null,
        action_history: [{
          action: "Incident Creation Failed",
          timestamp: new Date().toISOString(),
          details: "Used fallback data."
        }]
     }
  }
}

export async function runCorrelation(incident: Incident): Promise<{
  initial_hypothesis: string;
  suggested_fix: string;
  confidence_score: number;
  resolution_history_link: string;
  action_history: Incident['action_history'];
}> {
  await sleep(1500); // Simulate AI processing time

  const historicalIncidentTexts = historicalIncidents.map(
    (inc) =>
      `Incident: ${inc.incident_id}, Service: ${inc.service}, Description: ${inc.description}, Fix: ${inc.human_approved_fix}`
  );

  try {
    const result = await suggestRootCause({
      incidentText: incident.anomaly_sources, // Pass the raw log data to the AI
      historicalIncidentTexts,
    });

    // Find the matched incident to get the link
    const matchedIncident = historicalIncidents.find(inc => result.suggestedFix.includes(inc.human_approved_fix || ''));

    const newAction: ActionHistoryItem = {
        action: "AI Correlation",
        timestamp: new Date().toISOString(),
        details: `AI suggested fix with confidence ${result.confidenceScore.toFixed(2)}.`
    };
    
    await updateServiceNow(incident.incident_id, "In Progress", newAction.details);


    return {
      initial_hypothesis: result.reasoning,
      suggested_fix: result.suggestedFix,
      confidence_score: result.confidenceScore,
      resolution_history_link: matchedIncident ? `/incident/${matchedIncident.incident_id}` : '#',
      action_history: [newAction]
    };
  } catch (error) {
    console.error('AI correlation failed:', error);
    // Return a fallback if AI fails
    const fallback = historicalIncidents[0];
     const newAction: ActionHistoryItem = {
        action: "AI Correlation Failed",
        timestamp: new Date().toISOString(),
        details: `Using fallback hypothesis.`
    };
    return {
      initial_hypothesis: `AI correlation failed. Fallback hypothesis: ${fallback.initial_hypothesis}`,
      suggested_fix: fallback.suggested_fix || 'No fix available',
      confidence_score: 0.42,
      resolution_history_link: `/incident/${fallback.incident_id}`,
      action_history: [newAction]
    };
  }
}

async function updateServiceNow(incidentId: string, status: string, notes: string): Promise<void> {
    try {
        await fetch(`${BASE_URL}/api/servicenow/${incidentId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ state: status, work_notes: notes }),
        });
    } catch (error) {
        console.error(`Failed to update ServiceNow for incident ${incidentId}:`, error);
    }
}

export async function executeFix(incidentId: string, fixAction: string, incident: Incident): Promise<{ success: boolean; message: string; action_history: Incident['action_history'] }> {
  console.log(`Executing runbook for incident ${incidentId}: "${fixAction}"`);
  await sleep(2000); // Simulate runbook execution time

  const success = Math.random() > 0.15; // 85% success rate
  let message: string;
  let action: ActionHistoryItem;

  if (success) {
    message = `Fix for ${incidentId} executed successfully. Incident is now under verification.`;
    console.log(`Runbook for ${incidentId} executed successfully.`);
    action = {
      action: "Runbook Executed",
      timestamp: new Date().toISOString(),
      details: "Automated fix applied successfully. Starting verification period."
    };
    await updateServiceNow(incidentId, "Resolved", action.details);
  } else {
    message = `Fix execution for ${incidentId} failed. Needs manual investigation.`;
    console.error(`Runbook for ${incidentId} failed.`);
    action = {
      action: "Runbook Failed",
      timestamp: new Date().toISOString(),
      details: "Automated fix failed during execution."
    };
    await updateServiceNow(incidentId, "In Progress", action.details);
    // Log the failure event
     await logAuditEvent({
        incident_id: incidentId,
        feedback_type: 'thumbs-down',
        model_prediction: incident.initial_hypothesis,
        outcome: 'Failure',
        model_confidence_score: incident.confidence_score,
        runbook_execution_status: 'Failure',
        operator_approval: true,
        timestamp: new Date().toISOString(),
        escalation_flag: true,
    });
  }

  revalidatePath('/');
  return { success, message, action_history: [action] };
}

export async function escalateForManualInvestigation(
  incident: Incident,
  feedback: { reason: string; comment?: string }
): Promise<{ success: boolean; message: string; action_history: Incident['action_history'] }> {
  console.log(`Escalating incident ${incident.incident_id} for manual investigation.`);
  await sleep(500); // Simulate API call to update status

  const details = feedback.reason === 'Skipped' 
      ? "Operator denied fix and skipped feedback. Escalating for manual investigation."
      : `Operator denied fix. Reason: ${feedback.reason}. Comment: ${feedback.comment || 'N/A'}. Escalating for manual investigation.`;
      
  const action: ActionHistoryItem = {
      action: "Manual Escalation",
      timestamp: new Date().toISOString(),
      details
  };

  await updateServiceNow(incident.incident_id, "In Progress", action.details);
  
  // Log the denial event
    await logAuditEvent({
        incident_id: incident.incident_id,
        feedback_type: 'thumbs-down',
        operator_comment: `Reason: ${feedback.reason} - ${feedback.comment || 'N/A'}`,
        model_prediction: incident.initial_hypothesis,
        outcome: 'Denied',
        model_confidence_score: incident.confidence_score,
        runbook_execution_status: 'Denied',
        operator_approval: false,
        timestamp: new Date().toISOString(),
        escalation_flag: true,
    });
  
  revalidatePath('/');
  return { success: true, message: `Incident ${incident.incident_id} escalated.`, action_history: [action] };
}


export async function resolveIncident(incident: Incident): Promise<{ success: boolean; message: string; action_history: Incident['action_history'] }> {
  console.log(`Manually closing incident ${incident.incident_id}.`);
  await sleep(500);

  const action: ActionHistoryItem = {
    action: "Incident Resolved",
    timestamp: new Date().toISOString(),
    details: "Verification period complete. Incident is now closed."
  };

  await updateServiceNow(incident.incident_id, "Closed", action.details);
  
  // Log the successful resolution
    await logAuditEvent({
        incident_id: incident.incident_id,
        feedback_type: 'thumbs-up',
        model_prediction: incident.initial_hypothesis,
        outcome: 'Success',
        model_confidence_score: incident.confidence_score,
        runbook_execution_status: incident.automation_status === "Runbook Failed" ? 'Failure' : 'Success',
        operator_approval: true,
        timestamp: new Date().toISOString(),
        escalation_flag: false,
    });


  revalidatePath('/');
  return { success: true, message: `Incident ${incident.incident_id} has been resolved.`, action_history: [action] };
}
