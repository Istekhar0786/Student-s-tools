export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
}

export enum TaskType {
  OneTime = 'One-Time Task',
  Revision = 'Topic to Revise',
}

export interface Task {
  id: string;
  name: string;
  priority: Priority;
  type: TaskType;
  dueDate: string; // ISO string date 'YYYY-MM-DD'
  // For revision tasks
  revisionInterval?: number; // in days
  originalTopic?: string;
}

export interface ScheduledTask {
  name: string;
  time: string;
  priority: Priority;
  id: string; // Link back to the original task
}

export type Schedule = Record<string, ScheduledTask[]>;

export interface Class {
  id: string;
  name: string;
  days: string[]; // e.g., ['Monday', 'Wednesday']
  startTime: string; // e.g., '10:00'
  endTime: string; // e.g., '11:30'
  location?: string;
}
