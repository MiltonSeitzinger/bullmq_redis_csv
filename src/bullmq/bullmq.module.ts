import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullmqProvider } from './bullmq.provider';
import { BulkImportWorker } from './workers/bulk-import.worker';
import { CsvModule } from '../csv/csv.module';
import { Genre } from 'src/genre/entities/genre.entity';
import { GenreWorker } from './workers/genre.worker';

@Module({
  imports: [
    TypeOrmModule.forFeature([Genre]),
    CsvModule,
  ],
  providers: [
    BullmqProvider,
    BulkImportWorker,
    GenreWorker,
  ],
  exports: [BullmqProvider],
})
export class BullmqModule {}