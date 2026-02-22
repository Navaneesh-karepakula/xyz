import type { Timestamp } from 'firebase/firestore';

export type TaskStatus = 'Assigned' | 'In Progress' | 'Completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedToEmployeeId?: string;
  assignedToEmployeeFirebaseUid?: string;
  status: TaskStatus;
  assignmentDate: Timestamp;
  completionDate?: Timestamp;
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
