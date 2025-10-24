import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { GenreEnum } from '../enum/genre.enum';
import { Movie } from 'src/movies/entities/movie.entity';

@Entity('genre')
@Unique(['name'])
@Index('idx_genre_name', ['name'])
export class Genre {
	@PrimaryGeneratedColumn()
	@ApiProperty({ description: 'The id of the genre', example: 1 })
	id: number;

	@Column({ type: 'enum', enum: GenreEnum, nullable: false })
	@ApiProperty({ description: 'The name of the genre', example: GenreEnum.Comedy })
	name: GenreEnum;

	@OneToMany(() => Movie, (movie) => movie.genre)
	@ApiProperty({ description: 'Movies that belong to this genre', type: () => [Movie] })
	movies: Movie[];
}
