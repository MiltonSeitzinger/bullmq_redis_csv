import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateActorDto {
	@ApiProperty({ description: 'The name of the actor', example: 'John Doe' })
	@IsString()
	@IsNotEmpty()
	@MinLength(3)
	@MaxLength(150)
	name: string;
}
