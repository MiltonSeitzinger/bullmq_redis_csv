import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ActorsService } from './actors.service';

@Controller('actors')
export class ActorsController {
  constructor(private readonly actorsService: ActorsService) {}


  @Get()
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.actorsService.findAll(page, limit);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.actorsService.findOne(id);
  }

}
