'use server';
/**
 * @fileOverview An AI agent that recommends the most suitable employee for a given task.
 *
 * - recommendSmartTask - A function that handles the employee recommendation process for a task.
 * - SmartTaskRecommendationInput - The input type for the recommendSmartTask function.
 * - SmartTaskRecommendationOutput - The return type for the recommendSmartTask function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartTaskRecommendationInputSchema = z.object({
  taskDescription: z
    .string()
    .describe('A detailed description of the task to be assigned.'),
  requiredSkills: z
    .array(z.string())
    .describe('A list of skills required to complete the task.'),
  urgency: z.enum(['low', 'medium', 'high']).describe('The urgency level of the task.'),
  employees: z
    .array(
      z.object({
        id: z.string().describe('Unique identifier for the employee.'),
        name: z.string().describe('The name of the employee.'),
        skills: z.array(z.string()).describe('A list of skills the employee possesses.'),
        availability: z
          .boolean()
          .describe('True if the employee is currently available for new tasks.'),
        pastPerformanceScore: z
          .number()
          .min(0)
          .max(100)
          .describe(
            'A score (0-100) representing the employee\u0027s past performance on similar tasks.'
          ),
      })
    )
    .describe('A list of available employees with their details.'),
});
export type SmartTaskRecommendationInput = z.infer<
  typeof SmartTaskRecommendationInputSchema
>;

const SmartTaskRecommendationOutputSchema = z.object({
  recommendedEmployeeId: z
    .string()
    .describe('The ID of the most suitable employee for the task.'),
  reasoning: z
    .string()
    .describe(
      'A detailed explanation for why this employee was recommended, considering skills, availability, and past performance.'
    ),
});
export type SmartTaskRecommendationOutput = z.infer<
  typeof SmartTaskRecommendationOutputSchema
>;

export async function recommendSmartTask(
  input: SmartTaskRecommendationInput
): Promise<SmartTaskRecommendationOutput> {
  return smartTaskRecommendationFlow(input);
}

const smartTaskRecommendationPrompt = ai.definePrompt({
  name: 'smartTaskRecommendationPrompt',
  input: {schema: SmartTaskRecommendationInputSchema},
  output: {schema: SmartTaskRecommendationOutputSchema},
  prompt: `You are an expert task allocation specialist. Your goal is to recommend the most suitable employee for a given task based on their skills, availability, and past performance.

Here are the details for the task:
Task Description: {{{taskDescription}}}
Required Skills: {{#each requiredSkills}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Urgency: {{{urgency}}}

Here are the available employees:
{{#each employees}}
Employee ID: {{{id}}}
Employee Name: {{{name}}}
Skills: {{#each skills}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Availability: {{#if availability}}Available{{else}}Not Available{{/if}}
Past Performance Score: {{{pastPerformanceScore}}}
---
{{/each}}

Consider the following criteria for your recommendation:
1.  **Skill Match**: How well do the employee's skills align with the required skills?
2.  **Availability**: Is the employee available to take on new tasks?
3.  **Past Performance**: A higher past performance score indicates better suitability.
4.  **Urgency**: For high urgency tasks, prioritize employees with excellent skill match and availability.

Based on the above information, recommend the single best employee and provide a clear, concise reasoning for your choice. Ensure the recommendedEmployeeId matches one of the provided employee IDs exactly.`,
});

const smartTaskRecommendationFlow = ai.defineFlow(
  {
    name: 'smartTaskRecommendationFlow',
    inputSchema: SmartTaskRecommendationInputSchema,
    outputSchema: SmartTaskRecommendationOutputSchema,
  },
  async (input) => {
    const {output} = await smartTaskRecommendationPrompt(input);
    return output!;
  }
);
