import { Worker } from 'bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Actor } from 'src/actors/entities/actor.entity';
import { CreateActorDto } from 'src/actors/dto/create-actor.dto';

@Injectable()
export class ActorWorker implements OnModuleInit {
  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Actor)
    private readonly actorRepository: Repository<Actor>,
  ) {}

  async onModuleInit() {
    const connection = {
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
    };

    new Worker(
      'actor-operations',
      async (job) => {
        console.log(`� Procesando job de actor: ${job.name} (ID: ${job.id})`);
        this.createActors(job.data);
        return { message: 'Procesado en bulk-import.worker' };
      },
      { connection, concurrency: 5 },
    );

    console.log('✅ Country Worker iniciado');
  }

  private async createActors(data: CreateActorDto[]): Promise<Actor[]> {
    try {
      const actors = data.map((a) => this.actorRepository.create(a));
      const saved = await this.actorRepository.save(actors);
      console.log(`✅ Actors creados: ${saved.map((a) => a.name).join(', ')}`);
      return saved;
    } catch (error) {
      console.error(`❌ Error creando actors:`, error);
      throw error;
    }
  }
}