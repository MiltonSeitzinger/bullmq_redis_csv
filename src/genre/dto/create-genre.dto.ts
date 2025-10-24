import { ApiProperty } from '@nestjs/swagger';
import { GenreEnum } from '../enum/genre.enum';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class CreateGenreDto {
	@ApiProperty({ description: 'The name of the genre', example: GenreEnum.Comedy })
	@IsEnum(GenreEnum)
	@IsNotEmpty()
	name: GenreEnum;
}
