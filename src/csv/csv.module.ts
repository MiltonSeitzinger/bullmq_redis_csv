import { Module } from '@nestjs/common';
import { CsvController } from './csv.controller';
import { CsvReaderService } from './services/csv-reader.service';
import { BulkImportService } from './services/bulk-import.service';
import { BullmqProvider } from '../bullmq/bullmq.provider';

@Module({
  controllers: [CsvController],
  providers: [CsvReaderService, BulkImportService, BullmqProvider],
  exports: [CsvReaderService, BulkImportService],
})
export class CsvModule {}