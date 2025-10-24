import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Movie } from 'src/movies/entities/movie.entity';

@Entity('country')
@Unique(['name'])
@Index('idx_country_name', ['name'])
export class Country {
	@PrimaryGeneratedColumn()
	@ApiProperty({ description: 'The id of the country', example: 1 })
	id: number;

	@Column({ type: 'varchar', length: 150, nullable: false })
	@ApiProperty({ description: 'The name of the country', example: 'United States' })
	name: string;

	@OneToMany(() => Movie, (movie) => movie.country)
	@ApiProperty({ description: 'Movies produced in this country', type: () => [Movie] })
	movies: Movie[];
}
