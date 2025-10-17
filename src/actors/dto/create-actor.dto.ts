import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateActorDto {
  @ApiProperty({ description: 'The name of the actor', example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
