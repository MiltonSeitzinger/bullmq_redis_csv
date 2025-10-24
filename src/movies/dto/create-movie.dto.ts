import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsDateString, IsNumber, IsOptional, Min, Max, IsNotEmpty, Length } from 'class-validator';

export class CreateMovieDto {
	@ApiProperty({ description: 'The title of the movie', example: 'Might toward capital' })
	@IsString()
	@IsNotEmpty()
	@Length(3, 255)
	title: string;

	@ApiProperty({ description: 'The release year of the movie', example: 2003 })
	@IsInt()
	@IsNotEmpty()
	@Min(1900)
	@Max(2100)
	release_year: number;

	@ApiProperty({ description: 'The release date of the movie', example: '2003-09-28' })
	@IsDateString()
	@IsNotEmpty()
	release_date: string;

	@ApiProperty({ description: 'ID of the country', example: 1 })
	@IsInt()	
	@IsNotEmpty()
	country_id: number;

	@ApiProperty({ description: 'ID of the genre', example: 1 })
	@IsInt()
	@IsNotEmpty()
	genre_id: number;

	@ApiProperty({ description: 'ID of the director', example: 1 })
	@IsInt()
	@IsNotEmpty()
	director_id: number;

	@ApiProperty({ description: 'ID of the main actor', example: 1 })
	@IsInt()
	@IsNotEmpty()
	actor_id: number;

	@ApiProperty({ description: 'Budget in USD', example: 6577427.79, required: false })
	@IsOptional()
	@IsNumber()
	budget_usd?: number;

	@ApiProperty({ description: 'US box office in USD', example: 6613685.82, required: false })
	@IsOptional()
	@IsNumber()
	us_box_office_usd?: number;

	@ApiProperty({ description: 'Global box office in USD', example: 15472035.66, required: false })
	@IsOptional()
	@IsNumber()
	
	global_box_office_usd?: number;

	@ApiProperty({ description: 'Opening day sales in USD', example: 1778530.85, required: false })
	@IsOptional()
	@IsNumber()
	opening_day_sales_usd?: number;

	@ApiProperty({ description: 'One week sales in USD', example: 3034053.32, required: false })
	@IsOptional()
	@IsNumber()
	one_week_sales_usd?: number;

	@ApiProperty({ description: 'IMDb rating (0–10)', example: 6.2, required: false })
	@IsOptional()
	@IsNumber()
	@Min(0)
	@Max(10)
	imdb_rating?: number;

	@ApiProperty({ description: 'Rotten Tomatoes score (0–100)', example: 58, required: false })
	@IsOptional()
	@IsInt()
	@Min(0)
	@Max(100)
	rotten_tomatoes_score?: number;
}
