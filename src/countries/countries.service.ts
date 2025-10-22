import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Country } from './entities/country.entity';
import { PaginationResponse } from 'src/common/interface/common.interface';

@Injectable()
export class CountriesService {
  constructor(
    @InjectRepository(Country)
    private readonly countryRepository: Repository<Country>,
  ) {}

  async findAll(page: number = 1, limit: number = 50): Promise<PaginationResponse<Country>> {
    const [data, total] = await this.countryRepository.findAndCount({
      order: { name: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
      select: ['name'],
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: number): Promise<Country> {
    const country = await this.countryRepository.findOne({
      where: { id },
    });

    if (!country) {
        throw new NotFoundException(`Country con ID ${id} no encontrado`);
    }

    return country;
  }
}