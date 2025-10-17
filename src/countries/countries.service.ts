import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCountryDto } from './dto/create-country.dto';
import { BullmqProvider } from '../bullmq/bullmq.provider';
import { JobResponse } from '../common/interface/job-response.interface';
import { JobStatusResponse } from '../common/interface/job-response.interface';
import { Country } from './entities/country.entity';

@Injectable()
export class CountriesService {
  constructor(
    @InjectRepository(Country)
    private readonly countryRepository: Repository<Country>,
    private readonly bullmq: BullmqProvider,
  ) {}

  async create(createCountryDto: CreateCountryDto): Promise<JobResponse> {
    const job = await this.bullmq.csvQueue.add('import-countries-chunk', createCountryDto);

    return {
      message: 'Country encolado para importación',
      jobId: job.id,
      status: 'pending',
    };
  }

  async findAll(page: number = 1, limit: number = 50) {
    const [data, total] = await this.countryRepository.findAndCount({
      order: { name: 'ASC' },
    });

    return data;
  }

  async findOne(id: number) {
    const country = await this.countryRepository.findOne({
      where: { id },
    });

    if (!country) {
        throw new NotFoundException(`Country con ID ${id} no encontrado`);
    }

    return country;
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