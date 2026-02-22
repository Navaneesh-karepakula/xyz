'use server';

import {
  generatePredictiveProductivityScore,
  type ProductivityScoreInput,
} from '@/ai/flows/ai-predictive-productivity-score';
import {
  recommendSmartTask,
  type SmartTaskRecommendationInput,
} from '@/ai/flows/ai-smart-task-recommendation';
import {
  skillGapAnalysis,
  type SkillGapAnalysisInput,
} from '@/ai/flows/ai-skill-gap-analysis';

import type { Employee, Task } from './types';

export async function getProductivityScore(employee: Employee, tasks: Task[]) {
  if (!employee) {
    throw new Error('Employee not found');
  }

  const input: ProductivityScoreInput = {
    employeeName: employee.name,
    tasks: tasks.map(task => ({
      id: task.id,
      description: task.description,
      status: task.status,
      difficulty: task.difficulty,
      urgency: task.urgency,
      assignmentDate: task.assignmentDate,
      completionDate: task.completionDate,
    })),
  };

  try {
    const result = await generatePredictiveProductivityScore(input);
    return result;
  } catch (error) {
    console.error('Error generating productivity score:', error);
    return null;
  }
}

export async function getSkillGapAnalysis(employee: Employee, roleRequirements: string[]) {
    if (!employee) {
        throw new Error('Employee not found');
    }

    const input: SkillGapAnalysisInput = {
        employeeSkills: employee.skills,
        roleRequirements: roleRequirements,
    };

    try {
        const result = await skillGapAnalysis(input);
        return result;
    } catch (error) {
        console.error('Error generating skill gap analysis:', error);
        return null;
    }
}

export async function getSmartTaskRecommendation(taskDescription: string, requiredSkills: string[], urgency: 'low' | 'medium' | 'high', employees: (Employee & { id: string })[]) {
    const input: SmartTaskRecommendationInput = {
        taskDescription,
        requiredSkills,
        urgency,
        employees: employees.map(e => ({
            id: e.id,
            name: e.name,
            skills: e.skills,
            availability: e.availability,
            pastPerformanceScore: e.pastPerformanceScore
        }))
    };
    
    try {
        const result = await recommendSmartTask(input);
        const recommendedEmployee = employees.find(e => e.id === result.recommendedEmployeeId);
        return { ...result, recommendedEmployee };
    } catch (error) {
        console.error('Error getting smart task recommendation:', error);
        return null;
    }
}
