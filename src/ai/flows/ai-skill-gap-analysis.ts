'use server';
/**
 * @fileOverview An AI agent for skill gap analysis.
 *
 * - skillGapAnalysis - A function that handles the skill gap analysis process.
 * - SkillGapAnalysisInput - The input type for the skillGapAnalysis function.
 * - SkillGapAnalysisOutput - The return type for the skillGapAnalysis function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SkillGapAnalysisInputSchema = z.object({
  employeeSkills: z.array(z.string()).describe("A list of the employee's current skills."),
  roleRequirements: z.array(z.string()).describe("A list of skills required for the employee's role."),
});
export type SkillGapAnalysisInput = z.infer<typeof SkillGapAnalysisInputSchema>;

const SkillGapAnalysisOutputSchema = z.object({
  missingSkills: z.array(z.string()).describe('A list of skills the employee is missing based on role requirements.'),
  analysis: z.string().describe('A detailed explanation of the skill gap analysis and suggestions for development.'),
});
export type SkillGapAnalysisOutput = z.infer<typeof SkillGapAnalysisOutputSchema>;

export async function skillGapAnalysis(input: SkillGapAnalysisInput): Promise<SkillGapAnalysisOutput> {
  return skillGapAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'skillGapAnalysisPrompt',
  input: { schema: SkillGapAnalysisInputSchema },
  output: { schema: SkillGapAnalysisOutputSchema },
  prompt: `You are an expert HR consultant specializing in skill development and career planning.

Your task is to analyze an employee's current skills against the requirements for their role and identify any missing skills.
Provide a list of these missing skills and a detailed analysis including why these skills are important and general suggestions for development.

Employee's current skills: {{{employeeSkills}}}
Role requirements: {{{roleRequirements}}}`,
});

const skillGapAnalysisFlow = ai.defineFlow(
  {
    name: 'skillGapAnalysisFlow',
    inputSchema: SkillGapAnalysisInputSchema,
    outputSchema: SkillGapAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
