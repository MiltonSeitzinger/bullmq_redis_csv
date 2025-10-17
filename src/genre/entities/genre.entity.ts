import { ApiProperty } from "@nestjs/swagger";
import { Column, Entity, Index, PrimaryGeneratedColumn, Unique } from "typeorm";
import { GenreEnum } from "../enum/genre.enum";

@Entity('genre')
@Unique(['name'])
@Index('idx_genre_name', ['name'])
export class Genre {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: 'The id of the genre', example: 1 })
  id: number;

  @Column({ type: 'enum', enum: GenreEnum, nullable: false })
  @ApiProperty({ description: 'The name of the genre', example: GenreEnum.Comedy})
  name: GenreEnum;
}
