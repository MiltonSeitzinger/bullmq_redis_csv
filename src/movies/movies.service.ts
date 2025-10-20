import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMovieDto } from './dto/create-movie.dto';
import { Movie } from './entities/movie.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BullmqProvider } from 'src/bullmq/bullmq.provider';

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,
    private readonly bullmq: BullmqProvider,
  ) {}

  async create(createMovieDto: CreateMovieDto) {
    const job = await this.bullmq.csvQueue.add('import-movies-chunk', createMovieDto);

    return {
      message: 'Movie encolado para importación',
      jobId: job.id,
      status: 'pending',
    };
  }

  async findAll(page: number = 1, limit: number = 50) {
    const [data, total] = await this.movieRepository.findAndCount({
      order: { title: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: number) {
    const movie = await this.movieRepository.findOne({
      where: { id },
    });

    if (!movie) {
      throw new NotFoundException(`Movie con ID ${id} no encontrado`);
    }

    return movie;
  }

}
