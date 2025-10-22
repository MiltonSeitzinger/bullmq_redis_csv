import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';

@Injectable()
export class BullmqProvider implements OnModuleInit {
	public readonly csvQueue: Queue;

	constructor(private readonly configService: ConfigService) {
		const connection = {
			host: this.configService.get<string>('REDIS_HOST'),
			port: this.configService.get<number>('REDIS_PORT')
		};

		const defaultJobOptions = {
			attempts: 3,
			backoff: {
				type: 'exponential' as const,
				delay: 2000
			},
			removeOnComplete: 100,
			removeOnFail: false
		};

		// UNA SOLA COLA para todos los imports
		this.csvQueue = new Queue('csv-imports', {
			connection,
			defaultJobOptions
		});
	}

	async onModuleInit(): Promise<void> {
		console.log('✅ BullMQ Queue inicializada (csv-imports)');
	}

	/**
	 * Obtiene estadísticas de la cola
	 */
	async getAllQueuesStats() {
		const counts = await this.csvQueue.getJobCounts('waiting', 'active', 'completed', 'failed');

		return {
			name: 'csv-imports',
			...counts
		};
	}
}
