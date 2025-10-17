import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty } from "class-validator";

export class CreateDirectorDto {
  @ApiProperty({ description: 'The name of the director', example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
