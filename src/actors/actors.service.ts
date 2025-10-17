import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BullmqProvider } from '../bullmq/bullmq.provider';
import { JobResponse } from '../common/interface/job-response.interface';
import { JobStatusResponse } from '../common/interface/job-response.interface';
import { Actor } from './entities/actor.entity';
import { CreateActorDto } from './dto/create-actor.dto';

@Injectable()
  export class ActorsService {
  constructor(
    @InjectRepository(Actor)
    private readonly actorRepository: Repository<Actor>,
    private readonly bullmq: BullmqProvider,
  ) {}

  async create(createActorDto: CreateActorDto): Promise<JobResponse> {
    const job = await this.bullmq.csvQueue.add('import-actors-chunk', createActorDto);

    return {
      message: 'Actor encolado para importación',
      jobId: job.id,
      status: 'pending',
    };
  }

  async findAll(page: number = 1, limit: number = 50) {
    const [data, total] = await this.actorRepository.findAndCount({
      order: { name: 'ASC' },
    });

    return data;
  }

  async findOne(id: number) {
    const actor = await this.actorRepository.findOne({
      where: { id },
    });

    if (!actor) {
          throw new NotFoundException(`Actor con ID ${id} no encontrado`);
    }

    return actor;
  }

  // Verificar estado del job
  async getJobStatus(jobId: string): Promise<JobStatusResponse> {
    const job = await this.bullmq.csvQueue.getJob(jobId);

    if (!job) {
      throw new NotFoundException(`Job ${jobId} no encontrado`);
    }

    const state = await job.getState();

    return {
      jobId: job.id,
      name: job.name,
      state,
      progress: job.progress as number,
      data: job.data,
      returnvalue: job.returnvalue,
      failedReason: job.failedReason,
      attemptsMade: job.attemptsMade,
    };
  }
}