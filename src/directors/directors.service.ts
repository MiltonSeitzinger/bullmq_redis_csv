import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BullmqProvider } from '../bullmq/bullmq.provider';
import { JobResponse } from '../common/interface/job-response.interface';
import { JobStatusResponse } from '../common/interface/job-response.interface';
import { Director } from './entities/director.entity';
import { CreateDirectorDto } from './dto/create-director.dto';

@Injectable()
  export class DirectorsService {
  constructor(
    @InjectRepository(Director)
    private readonly directorRepository: Repository<Director>,
    private readonly bullmq: BullmqProvider,
  ) {}

  async create(createDirectorDto: CreateDirectorDto): Promise<JobResponse> {
    const job = await this.bullmq.csvQueue.add('import-directors-chunk', createDirectorDto);

    return {
      message: 'Director encolado para importación',
      jobId: job.id,
      status: 'pending',
    };
  }

  async findAll(page: number = 1, limit: number = 50) {
    const [data, total] = await this.directorRepository.findAndCount({
      order: { name: 'ASC' },
    });

    return data;
  }

  async findOne(id: number) {
    const director = await this.directorRepository.findOne({
      where: { id },
    });

    if (!director) {
            throw new NotFoundException(`Director con ID ${id} no encontrado`);
    }

    return director;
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