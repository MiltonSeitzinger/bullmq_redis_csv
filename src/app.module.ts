import { Module } from '@nestjs/common';
import { CsvModule } from './csv/csv.module';
import { BullmqModule } from './bullmq/bullmq.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { configuration } from './config/app.config';
import { envValidationSchema } from './config/env.validation';
import { getTypeOrmConfig } from './config/database.config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema: envValidationSchema,
    }),
    TypeOrmModule.forRootAsync({
      useFactory: getTypeOrmConfig,
      inject: [ConfigService],
    }),
    CsvModule,
    BullmqModule,
  ],
})
export class AppModule {}
