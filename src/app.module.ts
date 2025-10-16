import { Module } from '@nestjs/common';
import { CsvModule } from './csv/csv.module';
import { BullmqModule } from './bullmq/bullmq.module';

@Module({ imports: [CsvModule, BullmqModule] })
export class AppModule {}
