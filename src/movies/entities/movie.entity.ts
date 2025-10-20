import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Country } from 'src/countries/entities/country.entity';  
import { Genre } from 'src/genre/entities/genre.entity';
import { Director } from 'src/directors/entities/director.entity';
import { Actor } from 'src/actors/entities/actor.entity';

@Entity('movie')
@Unique(['title', 'release_year'])
@Index('idx_movie_title_year', ['title', 'release_year'])
@Index('idx_movie_title', ['title'])
export class Movie {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: 'The id of the movie', example: 1 })
  id: number;

  @Column({ type: 'varchar', length: 255, nullable: false })
  @ApiProperty({ description: 'The title of the movie', example: 'Might toward capital' })
  title: string;

  @Column({ type: 'int', nullable: false })
  @ApiProperty({ description: 'The release year of the movie', example: 2003 })
  release_year: number;

  @Column({ type: 'date', nullable: false })
  @ApiProperty({ description: 'The release date of the movie', example: '2003-09-28' })
  release_date: Date;

  // 🔗 Relaciones
  @ManyToOne(() => Country, (country) => country.movies, { eager: true })
  @JoinColumn({ name: 'country_id' })
  @ApiProperty({ description: 'Country where the movie was produced', type: () => Country })
  country: Country;

  @ManyToOne(() => Genre, (genre) => genre.movies, { eager: true })
  @JoinColumn({ name: 'genre_id' })
  @ApiProperty({ description: 'Genre of the movie', type: () => Genre })
  genre: Genre;

  @ManyToOne(() => Director, (director) => director.movies, { eager: true })
  @JoinColumn({ name: 'director_id' })
  @ApiProperty({ description: 'Director of the movie', type: () => Director })
  director: Director;

  @ManyToOne(() => Actor, (actor) => actor.movies, { eager: true })
  @JoinColumn({ name: 'actor_id' })
  @ApiProperty({ description: 'Main actor of the movie', type: () => Actor })
  actor: Actor;

  // 💰 Información financiera
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  @ApiProperty({ description: 'Budget of the movie in USD', example: 6577427.79 })
  budget_usd: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  @ApiProperty({ description: 'US box office revenue in USD', example: 6613685.82 })
  us_box_office_usd: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  @ApiProperty({ description: 'Global box office revenue in USD', example: 15472035.66 })
  global_box_office_usd: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  @ApiProperty({ description: 'Opening day sales in USD', example: 1778530.85 })
  opening_day_sales_usd: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  @ApiProperty({ description: 'First week sales in USD', example: 3034053.32 })
  one_week_sales_usd: number;

  // ⭐ Ratings
  @Column({ type: 'float', nullable: true })
  @ApiProperty({ description: 'IMDb rating', example: 6.2 })
  imdb_rating: number;

  @Column({ type: 'int', nullable: true })
  @ApiProperty({ description: 'Rotten Tomatoes score', example: 58 })
  rotten_tomatoes_score: number;
}
