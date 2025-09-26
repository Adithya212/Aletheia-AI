'use server';

import { suggestRootCause } from '@/ai/flows/suggest-root-cause';
import { historicalIncidents } from '@/lib/data';
import type { Incident } from '@/lib/types';
import { revalidatePath } from 'next/cache';

// Helper function to simulate network delay
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function runCorrelation(incident: Incident): Promise<{
  initial_hypothesis: string;
  suggested_fix: string;
  confidence_score: number;
}> {
  await sleep(1500); // Simulate AI processing time

  const historicalIncidentTexts = historicalIncidents.map(
    (inc) =>
      `Incident: ${inc.incident_id}, Service: ${inc.service}, Anomaly: ${inc.anomaly_sources}, Fix: ${inc.human_approved_fix}`
  );

  try {
    const result = await suggestRootCause({
      incidentText: `Service: ${incident.service}, Anomaly: ${incident.anomaly_sources}`,
      historicalIncidentTexts,
    });

    return {
      initial_hypothesis: `Based on similar historical incidents, the likely root cause is related to: ${result.suggestedRootCause}`,
      suggested_fix: result.suggestedRootCause,
      confidence_score: result.confidenceScore,
    };
  } catch (error) {
    console.error('AI correlation failed:', error);
    // Return a fallback if AI fails
    const fallback = historicalIncidents[0];
    return {
      initial_hypothesis: `AI correlation failed. Fallback hypothesis: ${fallback.initial_hypothesis}`,
      suggested_fix: fallback.suggested_fix,
      confidence_score: 0.42,
    };
  }
}

export async function executeFix(incidentId: string, fixAction: string): Promise<{ success: boolean; message: string }> {
  console.log(`Executing runbook for incident ${incidentId}: "${fixAction}"`);
  await sleep(2000); // Simulate runbook execution time

  // Simulate a chance of failure
  if (Math.random() > 0.15) { // 85% success rate
    console.log(`Runbook for ${incidentId} executed successfully.`);
    // In a real app, you would also update ServiceNow and log resolution data here
    revalidatePath('/');
    return { success: true, message: `Fix for ${incidentId} executed successfully.` };
  } else {
    console.error(`Runbook for ${incidentId} failed.`);
    revalidatePath('/');
    return { success: false, message: `Fix execution for ${incidentId} failed. Needs manual investigation.` };
  }
}

export async function escalateForManualInvestigation(incidentId: string): Promise<{ success: boolean, message: string }> {
  console.log(`Escalating incident ${incidentId} for manual investigation.`);
  await sleep(500); // Simulate API call to update status
  revalidatePath('/');
  return { success: true, message: `Incident ${incidentId} escalated.` };
}
