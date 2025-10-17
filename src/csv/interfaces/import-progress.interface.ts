export interface ImportProgress {
  entity: string; 
  progress: number;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  total: number;
  estimatedTimeRemaining?: string;
}