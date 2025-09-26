'use server';

/**
 * @fileOverview Suggests a likely root cause for a new incident based on historical data.
 *
 * - suggestRootCause - A function that handles the root cause suggestion process.
 * - SuggestRootCauseInput - The input type for the suggestRootCause function.
 * - SuggestRootCauseOutput - The return type for the suggestRootCause function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRootCauseInputSchema = z.object({
  incidentText: z.string().describe('The text describing the new incident.'),
  historicalIncidentTexts: z
    .array(z.string())
    .describe('Array of historical incident texts.'),
});
export type SuggestRootCauseInput = z.infer<typeof SuggestRootCauseInputSchema>;

const SuggestRootCauseOutputSchema = z.object({
  suggestedRootCause: z
    .string()
    .describe('The suggested root cause for the incident.'),
  confidenceScore: z
    .number()
    .describe(
      'The confidence score (0-1) for the suggested root cause.  Higher is better.'
    ),
  reasoning: z
    .string()
    .describe('A brief explanation of how the root cause was determined.')
});
export type SuggestRootCauseOutput = z.infer<typeof SuggestRootCauseOutputSchema>;

export async function suggestRootCause(
  input: SuggestRootCauseInput
): Promise<SuggestRootCauseOutput> {
  return suggestRootCauseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRootCausePrompt',
  input: {schema: SuggestRootCauseInputSchema},
  output: {schema: SuggestRootCauseOutputSchema},
  prompt: `You are an expert IT operator tasked with determining the root cause of incidents based on historical data.

You are given the text of a new incident, and a list of historical incidents.

Your task is to:
1. Find the historical incident that is most similar to the new incident.
2. Use the 'human_approved_fix' from the most similar historical incident as the 'suggestedRootCause' for the new incident.
3. Generate a 'confidenceScore' (0-1) indicating how confident you are in this suggestion. Base this on the similarity of the descriptions.
4. Construct a 'reasoning' statement based on the analysis. Use one of the following templates, filling in the placeholders with real data from the new and historical incidents.

Templates for reasoning:
- "Based on a similar incident on {service_name} that occurred recently, the likely root cause is {error_type}."
- "Alert patterns indicating {error_type} were detected in {service_name}, consistent with issues observed in a past incident."
- "There is high confidence ({confidence}%) that the incident was caused by {error_type} within the {service_name} module, referencing a past event."

New incident:
{{incidentText}}

Historical incidents (format is "Incident ID, Service, Description, Approved Fix"):
{{#each historicalIncidentTexts}}
- {{{this}}}
{{/each}}
`,
});

const suggestRootCauseFlow = ai.defineFlow(
  {
    name: 'suggestRootCauseFlow',
    inputSchema: SuggestRootCauseInputSchema,
    outputSchema: SuggestRootCauseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
