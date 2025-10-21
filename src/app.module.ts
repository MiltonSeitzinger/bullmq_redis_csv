import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CsvModule } from './csv/csv.module';
import { BullmqModule } from './bullmq/bullmq.module';
import { GenreModule } from './genre/genre.module';
import { configuration } from './config/app.config';
import { envValidationSchema } from './config/env.validation';
import { getTypeOrmConfig } from './config/database.config';
import { CountriesModule } from './countries/countries.module';
import { ActorsModule } from './actors/actors.module';
import { DirectorsModule } from './directors/directors.module';
import { MoviesModule } from './movies/movies.module';
import { MonitoringModule } from './metrics/monitoring.module';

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
    BullmqModule,
    CsvModule,
    GenreModule,
    CountriesModule,
    ActorsModule,
    DirectorsModule,
    MoviesModule,
    MonitoringModule
  ],
})
export class AppModule {}