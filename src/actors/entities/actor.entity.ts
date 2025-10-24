import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn, Unique } from 'typeorm';

import { Movie } from '../../movies/entities/movie.entity';

@Entity('actor')
@Unique(['name'])
@Index('idx_actor_name', ['name'])
export class Actor {
	@PrimaryGeneratedColumn()
	@ApiProperty({ description: 'The id of the actor', example: 1 })
	id: number;

	@Column({ type: 'varchar', length: 150, nullable: false })
	@ApiProperty({ description: 'The name of the actor', example: 'John Doe' })
	name: string;

	@OneToMany(() => Movie, (movie) => movie.actor)
	@ApiProperty({ description: 'Movies in which this actor appears', type: () => [Movie] })
	movies: Movie[];
}
