import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty } from "class-validator";

export class CreateCountryDto {
  @ApiProperty({ description: 'The name of the country', example: 'United States' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
