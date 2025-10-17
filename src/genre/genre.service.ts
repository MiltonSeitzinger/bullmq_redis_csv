import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Genre } from './entities/genre.entity';
import { CreateGenreDto } from './dto/create-genre.dto';
import { BullmqProvider } from '../bullmq/bullmq.provider';
import { JobResponse } from '../common/interface/job-response.interface';
import { JobStatusResponse } from '../common/interface/job-response.interface';

@Injectable()
export class GenreService {
  constructor(
    @InjectRepository(Genre)
    private readonly genreRepository: Repository<Genre>,
    private readonly bullmq: BullmqProvider,
  ) {}

  // CREATE (Asíncrono con BullMQ)
  async create(createGenreDto: CreateGenreDto): Promise<JobResponse> {
    const job = await this.bullmq.genreQueue.add('import-genre-chunk', createGenreDto);

    return {
      message: 'Genre encolado para importación',
      jobId: job.id,
      status: 'pending',
    };
  }

  // READ (Síncrono - lectura directa de DB)
  async findAll(page: number = 1, limit: number = 50) {
    const [data, total] = await this.genreRepository.findAndCount({
      order: { name: 'ASC' },
    });

    return data;
  }

  async findOne(id: number) {
    const genre = await this.genreRepository.findOne({
      where: { id },
    });

    if (!genre) {
      throw new NotFoundException(`Genre con ID ${id} no encontrado`);
    }

    return genre;
  }

  // Verificar estado del job
  async getJobStatus(jobId: string): Promise<JobStatusResponse> {
    const job = await this.bullmq.genreQueue.getJob(jobId);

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