import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Actor } from './entities/actor.entity';

@Injectable()
  export class ActorsService {
  constructor(
    @InjectRepository(Actor)
    private readonly actorRepository: Repository<Actor>,
  ) {}

  async findAll(page: number = 1, limit: number = 50): Promise<{ data: Actor[], total: number, page: number, limit: number }> {
    const [data, total] = await this.actorRepository.findAndCount({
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

  async findOne(id: number): Promise<Actor> {
    const actor = await this.actorRepository.findOne({
      where: { id },
    });

    if (!actor) {
      throw new NotFoundException(`Actor con ID ${id} no encontrado`);
    }

    return actor;
  }
}