import { Worker } from 'bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Country } from 'src/countries/entities/country.entity';
import { CreateCountryDto } from 'src/countries/dto/create-country.dto';

@Injectable()
export class CountryWorker implements OnModuleInit {
  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Country)
    private readonly countryRepository: Repository<Country>,
  ) {}

  async onModuleInit() {
    const connection = {
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
    };

    new Worker(
      'country-operations',
      async (job) => {
        console.log(`� Procesando job de country: ${job.name} (ID: ${job.id})`);
        this.createCountries(job.data);
        return { message: 'Procesado en bulk-import.worker' };
      },
      { connection, concurrency: 5 },
    );

    console.log('✅ Country Worker iniciado');
  }

  private async createCountries(data: CreateCountryDto[]): Promise<Country[]> {
    try {
      const countries = data.map((c) => this.countryRepository.create(c));
      const saved = await this.countryRepository.save(countries);
      console.log(`✅ Countries creados: ${saved.map((c) => c.name).join(', ')}`);
      return saved;
    } catch (error) {
      console.error(`❌ Error creando countries:`, error);
      throw error;
    }
  }
}