import { Injectable, NotFoundException } from '@nestjs/common';
import { Movie } from './entities/movie.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationResponse } from 'src/common/interface/common.interface';

@Injectable()
export class MoviesService {
	constructor(
		@InjectRepository(Movie)
		private readonly movieRepository: Repository<Movie>,
	) {}


	async findAll(page: number = 1, limit: number = 50): Promise<PaginationResponse<Movie>> {
		const [data, total] = await this.movieRepository.findAndCount({
			order: { title: 'ASC' },
			skip: (page - 1) * limit,
			take: limit
		});

		return {
			data,
			total,
			page,
			limit
		};
	}

	async findOne(id: number): Promise<Movie> {
		const movie = await this.movieRepository.findOne({
			where: { id }
		});

		if (!movie) {
			throw new NotFoundException(`Movie con ID ${id} no encontrado`);
		}

		return movie;
	}
}
