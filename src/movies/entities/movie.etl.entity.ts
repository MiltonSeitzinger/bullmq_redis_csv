import { Entity, Column, PrimaryGeneratedColumn, Index, Unique } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('movie')
@Index('idx_movie_title_year', ['title', 'release_year'])
@Index('idx_movie_title', ['title'])
export class MovieEtlEntity {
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

  // 🔗 Relaciones representadas como IDs
  @Column({ type: 'int', nullable: false })
  @ApiProperty({ description: 'The country id of the movie', example: 1 })
  country_id: number;

  @Column({ type: 'int', nullable: false })
  @ApiProperty({ description: 'The genre id of the movie', example: 1 })
  genre_id: number;

  @Column({ type: 'int', nullable: false })
  @ApiProperty({ description: 'The director id of the movie', example: 1 })
  director_id: number;

  @Column({ type: 'int', nullable: false })
  @ApiProperty({ description: 'The actor id of the movie', example: 1 })
  actor_id: number;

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
