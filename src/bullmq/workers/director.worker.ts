import { Worker } from 'bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Director } from 'src/directors/entities/director.entity';
import { CreateDirectorDto } from 'src/directors/dto/create-director.dto';

@Injectable()
export class DirectorWorker implements OnModuleInit {
  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Director)
    private readonly directorRepository: Repository<Director>,  
  ) {}

  async onModuleInit() {
    const connection = {
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
    };

    new Worker(
      'director-operations',
      async (job) => {
        console.log(`� Procesando job de director: ${job.name} (ID: ${job.id})`);
        this.createDirectors(job.data);
        return { message: 'Procesado en bulk-import.worker' };
      },
      { connection, concurrency: 5 },
    );

    console.log('✅ Director Worker iniciado');
  }

  private async createDirectors(data: CreateDirectorDto[]): Promise<Director[]> {
    try {
      const directors = data.map((d) => this.directorRepository.create(d));
      const saved = await this.directorRepository.save(directors);
      console.log(`✅ Directors creados: ${saved.map((d) => d.name).join(', ')}`);
      return saved;
    } catch (error) {
      console.error(`❌ Error creando directors:`, error);
      throw error;
    }
  }
}