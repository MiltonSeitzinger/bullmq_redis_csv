import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { RedisOptions, Worker } from 'bullmq';
import { Repository } from 'typeorm';

import { CreateActorDto } from '../../actors/dto/create-actor.dto';
import { Actor } from '../../actors/entities/actor.entity';
import { BULLMQ_WORKER_OPTIONS } from '../const/bull.const';

@Injectable()
export class ActorWorker implements OnModuleInit {
	private readonly logger: Logger;

	constructor(
		private readonly configService: ConfigService,
		@InjectRepository(Actor)
		private readonly actorRepository: Repository<Actor>,
	) {
		this.logger = new Logger(ActorWorker.name);
	}

	onModuleInit(): void {
		const connection: RedisOptions = {
			host: this.configService.get<string>('REDIS_HOST')!,
			port: this.configService.get<number>('REDIS_PORT')!
		};

		new Worker(
			BULLMQ_WORKER_OPTIONS.actor,
			async (job) => {
				this.logger.log(`🔍 Procesando job de actor: ${job.name} (ID: ${job.id})`);
				await this.createActors(job.data as CreateActorDto[]);
				return { message: 'Procesado en actor-operations' };
			},
			{ connection, concurrency: 5 }
		);

		this.logger.log('✅ Actor Worker iniciado (escuchando: actor-operations)');
	}

	private async createActors(data: CreateActorDto[]): Promise<Actor[]> {
		try {
			const actors = data.map((a) => this.actorRepository.create(a));
			const saved = await this.actorRepository.save(actors);
			this.logger.log(`✅ Actors creados: ${saved.map((a) => a.name).join(', ')}`);
			return saved;
		} catch (error) {
			this.logger.error(`❌ Error creando actors:`, error);
			throw error;
		}
	}
}
