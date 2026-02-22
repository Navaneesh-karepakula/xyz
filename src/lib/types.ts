export type TaskStatus = 'Assigned' | 'In Progress' | 'Completed';
export type TaskDifficulty = 'Low' | 'Medium' | 'High';
export type TaskUrgency = 'Low' | 'Medium' | 'High';

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedToEmployeeId?: string;
  assignedToEmployeeFirebaseUid?: string;
  status: TaskStatus;
  difficulty: TaskDifficulty;
  urgency: TaskUrgency;
  assignmentDate: string; // ISO Date string
  completionDate?: string; // ISO Date string
}

export interface Employee {
  name: string;
  role: string;
  department: string;
  skills: string[];
  avatarUrl: string;
  email: string;
  availability: boolean;
  pastPerformanceScore: number;
  employeeFirebaseUid: string;
  organizationId: string;
}

export interface Invitation {
  id: string;
  organizationId: string;
  email: string;
  name: string;
  role: string;
  department: string;
  status: 'pending' | 'accepted';
}
