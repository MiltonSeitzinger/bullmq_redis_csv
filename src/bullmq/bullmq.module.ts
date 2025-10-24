import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MonitoringService } from '../metrics/monitoring.service';
import { Director } from '../directors/entities/director.entity';
import { BulkImportWorker } from './workers/bulk-import.worker';
import { Country } from '../countries/entities/country.entity';
import { MonitorGateway } from '../metrics/monitor.gateway';
import { Movie } from '../movies/entities/movie.entity';
import { Actor } from '../actors/entities/actor.entity';
import { Genre } from '../genre/entities/genre.entity';
import { BullmqProvider } from './bullmq.provider';
import { CsvModule } from '../csv/csv.module';

@Module({
	imports: [TypeOrmModule.forFeature([Genre, Country, Actor, Director, Movie]), CsvModule],
	providers: [
		MonitoringService,
		MonitorGateway,
		BullmqProvider,
		BulkImportWorker,
	],
	exports: [BullmqProvider]
})
export class BullmqModule {}
