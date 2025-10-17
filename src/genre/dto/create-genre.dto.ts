import { ApiProperty } from "@nestjs/swagger";
import { GenreEnum } from "../enum/genre.enum";
import { IsEnum } from "class-validator";

export class CreateGenreDto {
  @ApiProperty({ description: 'The name of the genre', example: GenreEnum.Comedy })
  @IsEnum(GenreEnum)
  name: GenreEnum;
}
