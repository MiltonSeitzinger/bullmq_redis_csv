import { Controller, Post, Get, UploadedFile, UseInterceptors, Query, Param } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { BulkImportService } from './services/bulk-import.service';
import { BullmqProvider } from '../bullmq/bullmq.provider';
import { join } from 'path';
import { ImportEntity } from 'src/bullmq/enum/entity.enum';
import { csvUploadConfig } from './config/csv-upload.config';

@Controller('csv')
export class CsvController {
	constructor(
		private readonly bulkImportService: BulkImportService,
		private readonly bullmq: BullmqProvider
	) {}

	/**
	 * Importar genres desde CSV
	 */
	@Post('import/genres')
	@UseInterceptors((FileInterceptor('file', csvUploadConfig)))
	async importGenres(@UploadedFile() file: Express.Multer.File, @Query('chunkSize') chunkSize?: number) {
		const fullPath = join(process.cwd(), file.path);
		return await this.bulkImportService.startBulkImport(fullPath, ImportEntity.GENRE, chunkSize ? parseInt(chunkSize.toString()) : 5000);
	}

	/**
	 * Importar countries desde CSV
	 */
	@Post('import/countries')
	@UseInterceptors(
		FileInterceptor('file', csvUploadConfig)
	)
	async importCountries(@UploadedFile() file: Express.Multer.File, @Query('chunkSize') chunkSize?: number) {
		const fullPath = join(process.cwd(), file.path);
		return await this.bulkImportService.startBulkImport(fullPath, ImportEntity.COUNTRY, chunkSize ? parseInt(chunkSize.toString()) : 5000);
	}

	/**
	 * Importar actors desde CSV
	 */
	@Post('import/actors')
	@UseInterceptors(
		FileInterceptor('file', csvUploadConfig)
	)
	async importActors(@UploadedFile() file: Express.Multer.File, @Query('chunkSize') chunkSize?: number) {
		const fullPath = join(process.cwd(), file.path);
		return await this.bulkImportService.startBulkImport(fullPath, ImportEntity.ACTOR, chunkSize ? parseInt(chunkSize.toString()) : 5000);
	}

	/**
	 * Importar directors desde CSV
	 */
	@Post('import/directors')
	@UseInterceptors(
		FileInterceptor('file', csvUploadConfig)
	)
	async importDirectors(@UploadedFile() file: Express.Multer.File, @Query('chunkSize') chunkSize?: number) {
		const fullPath = join(process.cwd(), file.path);
		return await this.bulkImportService.startBulkImport(fullPath, ImportEntity.DIRECTOR, chunkSize ? parseInt(chunkSize.toString()) : 5000);
	}

	/**
	 * Importar movies desde CSV
	 */
	@Post('import/movies')
	@UseInterceptors(
		FileInterceptor('file', csvUploadConfig)
	)
	async importMovies(@UploadedFile() file: Express.Multer.File, @Query('chunkSize') chunkSize?: number) {
		const fullPath = join(process.cwd(), file.path);
		return await this.bulkImportService.startBulkImport(fullPath, ImportEntity.MOVIE, chunkSize ? parseInt(chunkSize.toString()) : 5000);
	}

	/**
	 * Ver progreso de importación
	 */
	@Get('import/progress/:entity')
	async getProgress(@Param('entity') entity: ImportEntity) {
		return await this.bulkImportService.getImportProgress(entity);
	}

	/**
	 * Ver estadísticas de todas las colas
	 */
	@Get('queues/stats')
	async getQueuesStats() {
		return await this.bullmq.getAllQueuesStats();
	}
}
