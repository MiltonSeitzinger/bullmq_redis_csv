import { Column, Entity, Index, PrimaryGeneratedColumn, Unique } from "typeorm";
import { ApiProperty } from "@nestjs/swagger";

@Entity('director')
@Unique(['name'])
@Index('idx_director_name', ['name'])
export class Director {
  @PrimaryGeneratedColumn()
  @ApiProperty({ description: 'The id of the director', example: 1 })
  id: number;
  
  @Column({ type: 'varchar', length: 150, nullable: false })
  @ApiProperty({ description: 'The name of the director', example: 'John Doe' })
  name: string;
}
