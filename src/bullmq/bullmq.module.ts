import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullmqProvider } from './bullmq.provider';
import { BulkImportWorker } from './workers/bulk-import.worker';
import { CsvModule } from '../csv/csv.module';
import { Genre } from 'src/genre/entities/genre.entity';
import { GenreWorker } from './workers/genre.worker';
import { CountryWorker } from './workers/country.worker';
import { Country } from 'src/countries/entities/country.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Genre, Country]),
    CsvModule,
  ],
  providers: [
    BullmqProvider,
    BulkImportWorker,
    GenreWorker,
    CountryWorker,
  ],
  exports: [BullmqProvider],
})
export class BullmqModule {}