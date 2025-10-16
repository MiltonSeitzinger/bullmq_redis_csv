import { Module } from '@nestjs/common';
import { BullmqProvider } from './bullmq.provider';
import { CsvWorker } from './csv.worker';

@Module({
  providers: [BullmqProvider, CsvWorker],
  exports: [BullmqProvider],
})
export class BullmqModule {}
