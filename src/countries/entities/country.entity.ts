import { ApiProperty } from "@nestjs/swagger";
import { Column, Entity, Index, PrimaryGeneratedColumn, Unique } from "typeorm";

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
}
