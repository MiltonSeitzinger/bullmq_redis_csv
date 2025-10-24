import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { GenreService } from './genre.service';

@Controller('genre')
export class GenreController {
	constructor(private readonly genreService: GenreService) {}

	@Get()
	findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
		return this.genreService.findAll(page, limit);
	}

	@Get(':id')
	findOne(@Param('id', ParseIntPipe) id: number) {
		return this.genreService.findOne(id);
	}
}
