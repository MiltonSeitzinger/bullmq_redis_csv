import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JobType, Queue, RedisOptions } from 'bullmq';
import { BULLMQ_WORKER_OPTIONS } from './const/bull.const';
import { JOB_TYPES } from './const/Job.const';

@Injectable()
export class BullmqProvider implements OnModuleInit {
	private readonly logger: Logger;
	public readonly csvQueue: Queue;

	constructor(private readonly configService: ConfigService) {
		this.logger = new Logger(BullmqProvider.name);
		const connection: RedisOptions = {
			host: this.configService.get<string>('REDIS_HOST')!,
			port: this.configService.get<number>('REDIS_PORT')!
		};

		const defaultJobOptions = {
			attempts: this.configService.get<number>('BULLMQ_ATTEMPTS')!,
			backoff: {
				type: this.configService.get<string>('BULLMQ_BACKOFF_TYPE')! ,
				delay: this.configService.get<number>('BULLMQ_DELAY')!
			},
			removeOnComplete: this.configService.get<number>('BULLMQ_REMOVE_ON_COMPLETE')!,
			removeOnFail: this.configService.get<boolean>('BULLMQ_REMOVE_ON_FAIL')!
		};
		this.csvQueue = new Queue(BULLMQ_WORKER_OPTIONS.csv, {
			connection,
			defaultJobOptions
		});
	}

	async onModuleInit(): Promise<void> {
		this.logger.log('✅ BullMQ Queue inicializada (csv-imports)');
	}

	/**
	 * Obtiene estadísticas de la cola
	 */
	async getAllQueuesStats() {
		const counts = await this.csvQueue.getJobCounts(...(Object.values(JOB_TYPES) as JobType[]));

		return {
			name: BULLMQ_WORKER_OPTIONS.csv,
			...counts
		};
	}
}
