import { Worker } from 'bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Genre } from '../../genre/entities/genre.entity';
import { CreateGenreDto } from 'src/genre/dto/create-genre.dto';

@Injectable()
export class GenreWorker implements OnModuleInit {
  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Genre)
    private readonly genreRepository: Repository<Genre>,
  ) {}

  async onModuleInit() {
    const connection = {
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
    };

    new Worker(
      'genre-operations',
      async (job) => {
        console.log(`🎬 Procesando job de genre: ${job.name} (ID: ${job.id})`);
        this.createGenres(job.data);
        return { message: 'Procesado en bulk-import.worker' };
      },
      { connection, concurrency: 5 },
    );

    console.log('✅ Genre Worker iniciado');
  }

  private async createGenres(data: CreateGenreDto[]): Promise<Genre[]> {
    try {
      const genres = data.map((g) => this.genreRepository.create(g));
      const saved = await this.genreRepository.save(genres);
      console.log(`✅ Genres creados: ${saved.map((g) => g.name).join(', ')}`);
      return saved;
    } catch (error) {
      console.error(`❌ Error creando genres:`, error);
      throw error;
    }
  }
}