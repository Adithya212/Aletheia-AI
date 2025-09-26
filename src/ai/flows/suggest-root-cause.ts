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

Find the historical incident that is most similar to the new incident, and suggest its root cause as the root cause of the new incident.

New incident:
{{incidentText}}

Historical incidents:
{{#each historicalIncidentTexts}}
- {{{this}}}
{{/each}}

Return the suggested root cause and a confidence score (0-1) indicating how confident you are in the suggestion.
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
