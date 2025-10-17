export interface JobResponse {
  message: string;
  jobId: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
}

export interface JobStatusResponse {
  jobId: string;
  name: string;
  state: string;
  progress: number;
  data: any;
  returnvalue?: any;
  failedReason?: string;
  attemptsMade: number;
}