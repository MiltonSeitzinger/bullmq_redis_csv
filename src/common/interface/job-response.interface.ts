import { JobState } from 'bullmq';

export interface JobResponse {
	message: string;
	jobId: string;
	status: JobState;
}
