import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { RedisOptions, Worker } from 'bullmq';
import { Repository } from 'typeorm';

import { CreateGenreDto } from '../../genre/dto/create-genre.dto';
import { BULLMQ_WORKER_OPTIONS } from '../const/bull.const';
import { Genre } from '../../genre/entities/genre.entity';

@Injectable()
export class GenreWorker implements OnModuleInit {
	private readonly logger: Logger;

	constructor(
		private readonly configService: ConfigService,
		@InjectRepository(Genre)
		private readonly genreRepository: Repository<Genre>
	) {
		this.logger = new Logger(GenreWorker.name);
	}

	async onModuleInit() {
		const connection: RedisOptions = {
			host: this.configService.get<string>('REDIS_HOST')!,
			port: this.configService.get<number>('REDIS_PORT')!
		};

		new Worker(
			BULLMQ_WORKER_OPTIONS.genre,
			async (job) => {
				this.logger.log(`🎬 Procesando job de genre: ${job.name} (ID: ${job.id})`);
				this.createGenres(job.data as CreateGenreDto[]);
				return { message: 'Procesado en bulk-import.worker' };
			}, { connection, concurrency: 5 }
		);

		this.logger.log('✅ Genre Worker iniciado (escuchando: genre-operations)');
	}

	private async createGenres(data: CreateGenreDto[]): Promise<Genre[]> {
		try {
			const genres = data.map((g) => this.genreRepository.create(g));
			const saved = await this.genreRepository.save(genres);
			this.logger.log(`✅ Genres creados: ${saved.map((g) => g.name).join(', ')}`);
			return saved;
		} catch (error) {
			this.logger.error(`❌ Error creando genres:`, error);
			throw error;
		}
	}
}
