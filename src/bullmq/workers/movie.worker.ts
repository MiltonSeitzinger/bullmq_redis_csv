import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { RedisOptions, Worker } from 'bullmq';
import { CreateMovieDto } from '../../movies/dto/create-movie.dto';
import { Movie } from '../../movies/entities/movie.entity';
import { BULLMQ_WORKER_OPTIONS } from '../const/bull.const';

@Injectable()
export class MovieWorker implements OnModuleInit {
	private readonly logger: Logger;

	constructor(
		private readonly configService: ConfigService,
		@InjectRepository(Movie)
		private readonly movieRepository: Repository<Movie>
	) {
		this.logger = new Logger(MovieWorker.name);
	}

	async onModuleInit() {
		const connection: RedisOptions = {
			host: this.configService.get<string>('REDIS_HOST')!,
			port: this.configService.get<number>('REDIS_PORT')!
		};

		new Worker(
			BULLMQ_WORKER_OPTIONS.movie,
			async (job) => {
				this.logger.log(`🔄 Procesando job de movie: ${job.name} (ID: ${job.id})`);
				this.createMovies(job.data as CreateMovieDto[]);
				return { message: 'Procesado en movie-operations' };
			},
			{ connection, concurrency: 5 }
		);

		this.logger.log('✅ Movie Worker iniciado (escuchando: movie-operations)');
	}

	private async createMovies(data: CreateMovieDto[]): Promise<Movie[]> {
		try {
			const movies = data.map((m) => this.movieRepository.create(m));
			const saved = await this.movieRepository.save(movies);
			this.logger.log(`✅ Movies creados: ${saved.map((m) => m.title).join(', ')}`);
			return saved;
		} catch (error) {
			this.logger.error(`❌ Error creando movies:`, error);
			throw error;
		}
	}
}
