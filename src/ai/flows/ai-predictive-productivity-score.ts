'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating an AI-powered
 *   predictive productivity score for an employee based on their task history.
 *
 * - generatePredictiveProductivityScore - A function that initiates the productivity score generation process.
 * - ProductivityScoreInput - The input type for the generatePredictiveProductivityScore function.
 * - ProductivityScoreOutput - The return type for the generatePredictiveProductivityScore function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Input Schema
const TaskSchema = z.object({
  taskId: z.string().describe('Unique identifier for the task.'),
  description: z.string().describe('A brief description of the task.'),
  status: z.enum(['Assigned', 'InProgress', 'Completed']).describe('Current status of the task.'),
  difficulty: z.enum(['Low', 'Medium', 'High']).describe('Difficulty level of the task.'),
  urgency: z.enum(['Low', 'Medium', 'High']).describe('Urgency level of the task.'),
  assignmentDate: z.string().datetime().describe('Date and time when the task was assigned (ISO format).'),
  completionDate: z.string().datetime().optional().describe('Date and time when the task was completed (ISO format), if applicable.'),
});

const ProductivityScoreInputSchema = z.object({
  employeeName: z.string().describe('The name of the employee.'),
  tasks: z.array(TaskSchema).describe('A list of all tasks assigned to the employee, with their status, difficulty, and urgency.'),
});
export type ProductivityScoreInput = z.infer<typeof ProductivityScoreInputSchema>;

// Output Schema
const ProductivityScoreOutputSchema = z.object({
  employeeName: z.string().describe('The name of the employee.'),
  productivityScore: z.number().min(0).max(100).describe('A comprehensive productivity score for the employee, ranging from 0 to 100.'),
  scoreExplanation: z.string().describe('A detailed explanation of how the productivity score was derived, considering task completion, difficulty, urgency, and timeliness.'),
  suggestionsForImprovement: z.string().describe('Actionable suggestions for the employee to improve their productivity and performance.'),
});
export type ProductivityScoreOutput = z.infer<typeof ProductivityScoreOutputSchema>;

// Tool Definition
const calculateWeightedScore = ai.defineTool(
  {
    name: 'calculateWeightedScore',
    description: 'Calculates a weighted productivity score for a list of tasks, specifically considering completed tasks and their difficulty, urgency, and timeliness. This tool helps in getting a quantitative assessment of task completion performance.',
    inputSchema: z.object({
      allTasks: z.array(TaskSchema).describe('An array of all tasks for the employee, including assigned, in-progress, and completed tasks. The tool will filter for completed tasks to calculate the score.'),
    }),
    outputSchema: z.object({
      weightedScore: z.number().describe('The calculated raw weighted score based on completed tasks, difficulty, urgency, and timeliness.'),
      detailedBreakdown: z.string().describe('A detailed explanation of how the weighted score was calculated for completed tasks.'),
    }),
  },
  async (input) => {
    let totalScore = 0;
    let breakdown = 'Score Calculation Breakdown:\n';
    const difficultyWeights = { 'Low': 1, 'Medium': 2, 'High': 3 };
    const urgencyWeights = { 'Low': 1, 'Medium': 2, 'High': 3 };
    const baseCompletionPoints = 10; // Base points for completing any task

    const completedTasks = input.allTasks.filter(task => task.status === 'Completed');

    if (completedTasks.length === 0) {
      return { weightedScore: 0, detailedBreakdown: 'No completed tasks found to score.' };
    }

    completedTasks.forEach(task => {
      let taskScore = baseCompletionPoints;
      breakdown += `- Task "${task.description}" (ID: ${task.taskId}):\n`;
      breakdown += `  - Base completion points: ${baseCompletionPoints}\n`;

      const difficultyBonus = difficultyWeights[task.difficulty] || 0;
      taskScore += difficultyBonus;
      breakdown += `  - Difficulty bonus (${task.difficulty}): +${difficultyBonus} points\n`;

      const urgencyBonus = urgencyWeights[task.urgency] || 0;
      taskScore += urgencyBonus;
      breakdown += `  - Urgency bonus (${task.urgency}): +${urgencyBonus} points\n`;

      if (task.assignmentDate && task.completionDate) {
        const assigned = new Date(task.assignmentDate);
        const completed = new Date(task.completionDate);
        const daysTaken = (completed.getTime() - assigned.getTime()) / (1000 * 60 * 60 * 24);
        let timelinessBonus = 0;
        if (daysTaken >= 0 && daysTaken <= 1) { // Completed within 1 day
          timelinessBonus = 2;
        } else if (daysTaken > 1 && daysTaken <= 3) { // Completed within 3 days
          timelinessBonus = 1;
        } else if (daysTaken < 0) { // Should not happen, but defensive
          timelinessBonus = 0;
        }
        taskScore += timelinessBonus;
        breakdown += `  - Timeliness bonus (days taken: ${daysTaken.toFixed(1)}): +${timelinessBonus} points\n`;
      } else {
        breakdown += `  - Timeliness not evaluated (missing assignment or completion date).\n`;
      }
      totalScore += taskScore;
      breakdown += `  - Total for this task: ${taskScore} points\n`;
    });

    breakdown += `\nOverall raw weighted score for completed tasks: ${totalScore}\n`;
    return { weightedScore: totalScore, detailedBreakdown: breakdown };
  }
);

// Prompt Definition
const productivityScorePrompt = ai.definePrompt({
  name: 'productivityScorePrompt',
  input: { schema: ProductivityScoreInputSchema },
  output: { schema: ProductivityScoreOutputSchema },
  tools: [calculateWeightedScore],
  system: `You are an expert AI assistant tasked with evaluating employee productivity.
  Your goal is to generate a comprehensive productivity score (0-100) for an employee, along with a detailed explanation and actionable suggestions for improvement.
  You must consider all provided task information, including status (Assigned, In Progress, Completed), difficulty, urgency, and timeliness.
  Use the 'calculateWeightedScore' tool to get a quantitative assessment of completed tasks.
  
  When providing the output, adhere strictly to the JSON schema provided in the output definition.`,
  prompt: `
  Employee Name: {{{employeeName}}}
  
  Here are all the tasks associated with the employee:
  {{#each tasks}}
    - Task ID: {{this.taskId}}
    - Description: {{this.description}}
    - Status: {{this.status}}
    - Difficulty: {{this.difficulty}}
    - Urgency: {{this.urgency}}
    {{#if this.completionDate}}
    - Completion Date: {{this.completionDate}}
    {{/if}}
    - Assignment Date: {{this.assignmentDate}}
  {{/each}}
  
  First, identify all completed tasks from the list above. Then, to get a preliminary weighted score and its detailed breakdown based on completed tasks, call the 'calculateWeightedScore' tool, passing the entire 'tasks' array to its 'allTasks' parameter.
  
  Based on the tool's output (its 'weightedScore' and 'detailedBreakdown') and by considering all other task information (including pending tasks and their attributes like difficulty and urgency, and the overall balance of work), determine the overall productivity score (0-100) for the employee.
  
  Your explanation must clearly justify the score, referencing specific task details, the weighted score from the tool, and the overall workload.
  Finally, provide specific, actionable suggestions for improvement tailored to the employee's performance as reflected in the task data.
  
  Tool call for weighted score of completed tasks: {{calculateWeightedScore allTasks=tasks}}
  `,
});

// Flow Definition
const aiPredictiveProductivityScoreFlow = ai.defineFlow(
  {
    name: 'aiPredictiveProductivityScoreFlow',
    inputSchema: ProductivityScoreInputSchema,
    outputSchema: ProductivityScoreOutputSchema,
  },
  async (input) => {
    const { output } = await productivityScorePrompt(input);
    return output!;
  }
);

/**
 * Generates a nuanced productivity score for an employee based on their task completion history,
 * considering task difficulty and urgency, to assess performance and identify areas for improvement.
 *
 * @param input - An object containing the employee's name and a list of their tasks.
 * @returns An object containing the employee's name, their productivity score (0-100),
 *          a detailed explanation of the score, and actionable suggestions for improvement.
 */
export async function generatePredictiveProductivityScore(
  input: ProductivityScoreInput
): Promise<ProductivityScoreOutput> {
  return aiPredictiveProductivityScoreFlow(input);
}
