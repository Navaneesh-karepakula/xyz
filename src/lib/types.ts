export type TaskStatus = 'Assigned' | 'In Progress' | 'Completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedToEmployeeId?: string;
  assignedToEmployeeFirebaseUid?: string;
  status: TaskStatus;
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
