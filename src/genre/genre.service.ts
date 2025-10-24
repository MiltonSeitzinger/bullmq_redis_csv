import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Genre } from './entities/genre.entity';
import { PaginationResponse } from 'src/common/interface/common.interface';

@Injectable()
export class GenreService {
	constructor(
		@InjectRepository(Genre)
		private readonly genreRepository: Repository<Genre>,
	) {}

	async findAll(page: number = 1, limit: number = 50): Promise<PaginationResponse<Genre>> {
		const [data, total] = await this.genreRepository.findAndCount({
			order: { name: 'ASC' },
			skip: (page - 1) * limit,
			take: limit,
			select: ['name']
		});

		return {
			data,
			total,
			page,
			limit
		};
	}

	async findOne(id: number): Promise<Genre>	 {
		const genre = await this.genreRepository.findOne({
			where: { id }
		});

		if (!genre) {
			throw new NotFoundException(`Genre con ID ${id} no encontrado`);
		}

		return genre;
	}

}
