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

import { getEmployeeById, getEmployees } from '@/lib/data';
import type { Task } from './types';

export async function getProductivityScore(employeeId: string) {
  const employee = await getEmployeeById(employeeId);
  if (!employee) {
    throw new Error('Employee not found');
  }

  const input: ProductivityScoreInput = {
    employeeName: employee.name,
    tasks: employee.tasks.map(task => ({
      taskId: task.taskId,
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

export async function getSkillGapAnalysis(employeeId: string, roleRequirements: string[]) {
    const employee = await getEmployeeById(employeeId);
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

export async function getSmartTaskRecommendation(taskDescription: string, requiredSkills: string[], urgency: 'low' | 'medium' | 'high') {
    const employees = await getEmployees();
    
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
        const recommendedEmployee = await getEmployeeById(result.recommendedEmployeeId);
        return { ...result, recommendedEmployee };
    } catch (error) {
        console.error('Error getting smart task recommendation:', error);
        return null;
    }
}

// Dummy action to simulate updating task status
export async function updateTaskStatus(taskId: string, status: Task['status']) {
    console.log(`Updating task ${taskId} to ${status}`);
    // In a real app, you would update this in your database.
    // For now, this is just a placeholder.
    await new Promise(resolve => setTimeout(resolve, 500));
    return { success: true, taskId, status };
}
