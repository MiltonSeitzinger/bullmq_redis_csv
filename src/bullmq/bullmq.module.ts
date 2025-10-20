import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullmqProvider } from './bullmq.provider';
import { BulkImportWorker } from './workers/bulk-import.worker';
import { CsvModule } from '../csv/csv.module';
import { Genre } from 'src/genre/entities/genre.entity';
import { GenreWorker } from './workers/genre.worker';
import { CountryWorker } from './workers/country.worker';
import { Country } from 'src/countries/entities/country.entity';
import { Actor } from 'src/actors/entities/actor.entity';
import { ActorWorker } from './workers/actor.worker';
import { Director } from 'src/directors/entities/director.entity';
import { DirectorWorker } from './workers/director.worker';
import { Movie } from 'src/movies/entities/movie.entity';
import { MovieWorker } from './workers/movie.worker';

@Module({
  imports: [
    TypeOrmModule.forFeature([Genre, Country, Actor, Director, Movie]),
    CsvModule,
  ],
  providers: [
    BullmqProvider,
    BulkImportWorker,
    GenreWorker,
    CountryWorker,
    ActorWorker,
    DirectorWorker,
    MovieWorker,
  ],
  exports: [BullmqProvider],
})
export class BullmqModule {}