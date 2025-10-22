export interface JobResponse {
	message: string;
	jobId: string;
	status: 'active' | 'completed' | 'failed' | 'pending';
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
