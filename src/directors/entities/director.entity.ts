import { ApiProperty } from '@nestjs/swagger';
import { Movie } from 'src/movies/entities/movie.entity';
import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('director')
@Unique(['name'])
@Index('idx_director_name', ['name'])
export class Director {
	@PrimaryGeneratedColumn()
	@ApiProperty({ description: 'The id of the director', example: 1 })
	id: number;

	@Column({ type: 'varchar', length: 150, nullable: false })
	@ApiProperty({ description: 'The name of the director', example: 'Christopher Nolan' })
	name: string;

	@OneToMany(() => Movie, (movie) => movie.director)
	@ApiProperty({ description: 'Movies directed by this director', type: () => [Movie] })
	movies: Movie[];
}
