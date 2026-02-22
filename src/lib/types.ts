export type TaskStatus = 'Assigned' | 'In Progress' | 'Completed';
export type TaskDifficulty = 'Low' | 'Medium' | 'High';
export type TaskUrgency = 'Low' | 'Medium' | 'High';

export interface Task {
  id: string; // Firestore document ID
  title: string;
  description: string;
  assignedToEmployeeId?: string;
  status: TaskStatus;
  difficulty: TaskDifficulty;
  urgency: TaskUrgency;
  assignmentDate: string; // ISO Date string
  completionDate?: string; // ISO Date string
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  skills: string[];
  avatarUrl: string;
  email: string;
  availability: boolean;
  pastPerformanceScore: number;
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
