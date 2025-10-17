import { ApiProperty } from "@nestjs/swagger";
import { Column, Entity, Index, PrimaryGeneratedColumn, Unique } from "typeorm";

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
}
