import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PaginationResponse } from 'src/common/interface/common.interface';
import { Repository } from 'typeorm';
import { Director } from './entities/director.entity';

@Injectable()
export class DirectorsService {
	constructor(
		@InjectRepository(Director)
		private readonly directorRepository: Repository<Director>
	) {}

	async findAll(page: number = 1, limit: number = 50): Promise<PaginationResponse<Director>> {
		const [data, total] = await this.directorRepository.findAndCount({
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

	async findOne(id: number): Promise<Director> {
		const director = await this.directorRepository.findOne({
			where: { id }
		});

		if (!director) {
			throw new NotFoundException(`Director con ID ${id} no encontrado`);
		}

		return director;
	}
}
