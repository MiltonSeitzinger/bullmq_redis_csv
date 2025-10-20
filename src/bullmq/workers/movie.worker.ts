import { Worker } from 'bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Movie } from 'src/movies/entities/movie.entity';
import { CreateMovieDto } from 'src/movies/dto/create-movie.dto';

@Injectable()
export class MovieWorker implements OnModuleInit {
  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
  ) {}

  async onModuleInit() {
    const connection = {
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
    };

    new Worker(
      'movie-operations',
      async (job) => {
        console.log(`� Procesando job de movie: ${job.name} (ID: ${job.id})`);
        this.createMovies(job.data);
        return { message: 'Procesado en bulk-import.worker' };
      },
      { connection, concurrency: 5 },
    );

    console.log('✅ Movie Worker iniciado');
  }

  private async createMovies(data: CreateMovieDto[]): Promise<Movie[]> {
    try {
      const movies = data.map((m) => this.movieRepository.create(m));
      const saved = await this.movieRepository.save(movies);
      console.log(`✅ Movies creados: ${saved.map((m) => m.title).join(', ')}`);
      return saved;
    } catch (error) {
      console.error(`❌ Error creando movies:`, error);
      throw error;
    }
  }
}