import { Module } from '@nestjs/common';
import { MoviesService } from './movies.service';
import { MoviesController } from './movies.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Movie } from './entities/movie.entity';
import { BullmqModule } from 'src/bullmq/bullmq.module';
import { MovieEtlEntity } from './entities/movie.etl.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Movie, MovieEtlEntity]),
    BullmqModule,
  ],
  controllers: [MoviesController],
  providers: [MoviesService],
  exports: [MoviesService],
})
export class MoviesModule {}
