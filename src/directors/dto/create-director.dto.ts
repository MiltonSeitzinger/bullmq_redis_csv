import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class CreateDirectorDto {
	@ApiProperty({ description: 'The name of the director', example: 'John Doe' })
	@IsString()
	@IsNotEmpty()
	@MinLength(3)
	@MaxLength(150)
	name: string;
}
