import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RedisOptions, Worker } from 'bullmq';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { Logger } from '@nestjs/common';

import { CreateDirectorDto } from '../../directors/dto/create-director.dto';
import { Director } from '../../directors/entities/director.entity';
import { BULLMQ_WORKER_OPTIONS } from '../const/bull.const';

@Injectable()
export class DirectorWorker implements OnModuleInit {
	private readonly logger: Logger;

	constructor(
		private readonly configService: ConfigService,
		@InjectRepository(Director)
		private readonly directorRepository: Repository<Director>
	) {
		this.logger = new Logger(DirectorWorker.name);
	}

	async onModuleInit() {
		const connection: RedisOptions = {
			host: this.configService.get<string>('REDIS_HOST')!,
			port: this.configService.get<number>('REDIS_PORT')!
		};

		new Worker(
			BULLMQ_WORKER_OPTIONS.director,
			async (job) => {
				this.logger.log(`🔄 Procesando job de director: ${job.name} (ID: ${job.id})`);
				this.createDirectors(job.data as CreateDirectorDto[]);
				return { message: 'Procesado en bulk-import.worker' };
			},
			{ connection, concurrency: 5 }
		);

		this.logger.log('✅ Director Worker iniciado (escuchando: director-operations)');
	}

	private async createDirectors(data: CreateDirectorDto[]): Promise<Director[]> {
		try {
			const directors = data.map((d) => this.directorRepository.create(d));
			const saved = await this.directorRepository.save(directors);
			this.logger.log(`✅ Directors creados: ${saved.map((d) => d.name).join(', ')}`);
			return saved;
		} catch (error) {
			this.logger.error(`❌ Error creando directors:`, error);
			throw error;
		}
	}
}
