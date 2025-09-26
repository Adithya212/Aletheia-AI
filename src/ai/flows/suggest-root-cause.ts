
'use server';

/**
 * @fileOverview Suggests a likely root cause and fix for a new incident based on historical data.
 *
 * - suggestRootCause - A function that handles the root cause suggestion process.
 * - SuggestRootCauseInput - The input type for the suggestRootCause function.
 * - SuggestRootCauseOutput - The return type for the suggestRootCause function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRootCauseInputSchema = z.object({
  incidentText: z.string().describe('The text describing the new incident, including raw log/alert data.'),
  historicalIncidentTexts: z
    .array(z.string())
    .describe('Array of historical incident texts for context and determining fixes.'),
});
export type SuggestRootCauseInput = z.infer<typeof SuggestRootCauseInputSchema>;

const SuggestRootCauseOutputSchema = z.object({
  suggestedFix: z
    .string()
    .describe('The suggested actionable fix for the incident, derived from historical data.'),
  confidenceScore: z
    .number()
    .describe(
      'The confidence score (0-1) for the suggested fix.  Higher is better.'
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
  prompt: `You are an expert IT operator tasked with determining the root cause of incidents and proposing a fix.

You are given the raw log and alert data for a new incident, and a list of historical incidents with their proven fixes.

Your task is to:
1. Analyze the raw log data for the new incident to determine the most likely root cause.
2. Find the most appropriate **fix** by looking at the historical incidents. Match the problem type from the new incident to the problem type in a historical incident, and select that incident's fix as the 'suggestedFix'.
3. Generate a 'confidenceScore' (0-1) indicating how confident you are in this suggestion. Base this on how well the new incident's logs match the problem description of the historical incident.
4. Construct a 'reasoning' statement based on your analysis of the new incident's log data. Use one of the following templates, filling in the placeholders.

Templates for reasoning:
- "The high error rate in '{service_name}' is directly correlated with '{error_type}' errors observed in the logs."
- "Log analysis indicates resource exhaustion in '{service_name}', specifically '{error_type}'."
- "The incident was likely caused by '{error_type}' within the '{service_name}' module, as evidenced by multiple log entries."

New incident data (Log/Alert):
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
