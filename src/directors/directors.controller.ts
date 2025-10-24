import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { PaginationResponse } from 'src/common/interface/common.interface';
import { DirectorsService } from './directors.service';
import { Director } from './entities/director.entity';

@Controller('directors')
export class DirectorsController {
	constructor(private readonly directorsService: DirectorsService) {}

	@Get()
	async findAll(@Query('page') page?: number, @Query('limit') limit?: number): Promise<PaginationResponse<Director>> {
		return await this.directorsService.findAll(page, limit);
	}

	@Get(':id')
	async findOne(@Param('id', ParseIntPipe) id: number): Promise<Director> {
		return await this.directorsService.findOne(id);
	}
}
