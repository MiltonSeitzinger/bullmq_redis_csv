import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength, MinLength } from 'class-validator';

export class CreateCountryDto {
	@ApiProperty({ description: 'The name of the country', example: 'United States' })
	@IsString()
	@IsNotEmpty()
	@MinLength(3)
	@MaxLength(150)
	name: string;
}
