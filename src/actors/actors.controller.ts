import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';

import { PaginationResponse } from '../common/interface/common.interface';
import { ActorsService } from './actors.service';
import { Actor } from './entities/actor.entity';

@Controller('actors')
export class ActorsController {
	constructor(private readonly actorsService: ActorsService) {}

	@Get()
	async findAll(@Query('page') page?: number, @Query('limit') limit?: number): Promise<PaginationResponse<Actor>> {
		return await this.actorsService.findAll(page, limit);
	}

	@Get(':id')
	async findOne(@Param('id', ParseIntPipe) id: number): Promise<Actor> {
		return await this.actorsService.findOne(id);
	}
}
