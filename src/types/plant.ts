export type CareType = 'water' | 'fertilize' | 'mist';

export interface CareSchedule {
  enabled: boolean;
  intervalDays: number;
  /** Local calendar date string in YYYY-MM-DD format */
  lastDoneAt: string;
}

export interface Plant {
  id: string;
  name: string;
  species: string;
  room: string;
  imageUrl: string;
  notes: string;
  createdAt: string;
  schedules: Record<CareType, CareSchedule>;
}

export interface CareLogEntry {
  id: string;
  plantId: string;
  plantName: string;
  careType: CareType;
  /** ISO timestamp when completed */
  completedAt: string;
  /** Local YYYY-MM-DD date string of completion */
  completedDate: string;
  /** Previous lastDoneAt for exact Undo reversal */
  previousLastDoneAt: string;
}

export type TaskStatus = 'overdue' | 'due' | 'upcoming';

export interface CareTask {
  key: string;
  plant: Plant;
  careType: CareType;
  dueDate: string;
  daysFromSelected: number;
  daysOverdue: number;
  status: TaskStatus;
  intervalDays: number;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  plants: Plant[];
  logs: CareLogEntry[];
}

export type AppTab = 'today' | 'plants' | 'journal' | 'data';

export interface PlantDraft {
  name: string;
  species: string;
  room: string;
  imageUrl: string;
  notes: string;
  schedules: Record<CareType, CareSchedule>;
}
