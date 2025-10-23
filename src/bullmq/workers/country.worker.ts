import { RedisOptions, Worker } from 'bullmq';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Country } from 'src/countries/entities/country.entity';
import { CreateCountryDto } from 'src/countries/dto/create-country.dto';
import { BULLMQ_WORKER_OPTIONS } from '../const/bull.const';

@Injectable()
export class CountryWorker implements OnModuleInit {
	private readonly logger: Logger;

	constructor(
		private readonly configService: ConfigService,
		@InjectRepository(Country)
		private readonly countryRepository: Repository<Country>
	) {
		this.logger = new Logger(CountryWorker.name);
	}

	async onModuleInit() {
		const connection: RedisOptions = {
			host: this.configService.get<string>('REDIS_HOST')!,
			port: this.configService.get<number>('REDIS_PORT')!
		};

		new Worker(
			BULLMQ_WORKER_OPTIONS.country,
			async (job) => {
				this.logger.log(`🔄 Procesando job de country: ${job.name} (ID: ${job.id})`);
				this.createCountries(job.data);
				return { message: 'Procesado en bulk-import.worker' };
			},
			{ connection, concurrency: 5 }
		);

		this.logger.log('✅ Country Worker iniciado (escuchando: country-operations)');
	}

	private async createCountries(data: CreateCountryDto[]): Promise<Country[]> {
		try {
			const countries = data.map((c) => this.countryRepository.create(c));
			const saved = await this.countryRepository.save(countries);
			this.logger.log(`✅ Countries creados: ${saved.map((c) => c.name).join(', ')}`);
			return saved;
		} catch (error) {
			this.logger.error(`❌ Error creando countries:`, error);
			throw error;
		}
	}
}
