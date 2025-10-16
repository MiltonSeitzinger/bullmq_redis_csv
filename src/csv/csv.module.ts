import { Module } from '@nestjs/common';
import { CsvController } from './csv.controller';
import { BullmqModule } from '../bullmq/bullmq.module';

@Module({
  imports: [BullmqModule],
  controllers: [CsvController],
})
export class CsvModule {}
