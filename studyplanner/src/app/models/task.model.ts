export interface TaskModel {
  id?: number;
  userId?: number;
  title: string;
  description: string;
  date: string; // ISO date string e.g. "2026-08-01"
  hours: number;
  isCompleted: boolean;
  scheduledDay?: string; // "Monday", "Tuesday", etc.
  scheduledTime?: string; // "10:00", "14:30", etc.
}

export interface TaskStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  totalHours: number;
  completedHours: number;
  completionRate: number;
  streakDays: number;
}
