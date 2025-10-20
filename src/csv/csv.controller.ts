// src/csv/csv.controller.ts
import {
  Controller,
  Post,
  Get,
  UploadedFile,
  UseInterceptors,
  Query,
  Param,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { BulkImportService } from './services/bulk-import.service';
import { BullmqProvider } from '../bullmq/bullmq.provider';
import { join } from 'path';
import { ImportEntity } from 'src/bullmq/enum/entity.enum';

@Controller('csv')
export class CsvController {
  constructor(
    private readonly bulkImportService: BulkImportService,
    private readonly bullmq: BullmqProvider,
  ) {}

  /**
   * Importar genres desde CSV
   */
  @Post('import/genres')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) =>
          cb(null, Date.now() + '-' + file.originalname),
      }),
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(csv)$/)) {
          return cb(new BadRequestException('Solo archivos CSV permitidos'), false);
        }
        cb(null, true);
      },
    }),
  )
  async importGenres(
    @UploadedFile() file: Express.Multer.File,
    @Query('chunkSize') chunkSize?: number,
  ) {
    const fullPath = join(process.cwd(), file.path);
    return await this.bulkImportService.startBulkImport(
      fullPath,
      ImportEntity.GENRE,
      chunkSize ? parseInt(chunkSize.toString()) : 5000,
    );
  }
  
  /**
   * Importar countries desde CSV
   */
  @Post('import/countries')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) =>
          cb(null, Date.now() + '-' + file.originalname),
      }),
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(csv)$/)) {
          return cb(new BadRequestException('Solo archivos CSV permitidos'), false);
        }
        cb(null, true);
      },
    }),
  )
  async importCountries(
    @UploadedFile() file: Express.Multer.File,
    @Query('chunkSize') chunkSize?: number,
  ) {
    const fullPath = join(process.cwd(), file.path);
    return await this.bulkImportService.startBulkImport(  
      fullPath,
      ImportEntity.COUNTRY,
      chunkSize ? parseInt(chunkSize.toString()) : 5000,
    );
  }

  /**
   * Importar actors desde CSV
   */
  @Post('import/actors')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) =>
          cb(null, Date.now() + '-' + file.originalname),
      }),
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(csv)$/)) {
          return cb(new BadRequestException('Solo archivos CSV permitidos'), false);
        }
        cb(null, true);
      },
    }),
  )
  async importActors(
    @UploadedFile() file: Express.Multer.File,
    @Query('chunkSize') chunkSize?: number,
  ) {
    const fullPath = join(process.cwd(), file.path);
    return await this.bulkImportService.startBulkImport(
      fullPath,
      ImportEntity.ACTOR,
      chunkSize ? parseInt(chunkSize.toString()) : 5000,
    );
  }

  /**
   * Importar directors desde CSV
   */
  @Post('import/directors')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) =>
          cb(null, Date.now() + '-' + file.originalname),
      }),
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(csv)$/)) {
          return cb(new BadRequestException('Solo archivos CSV permitidos'), false);
        }
        cb(null, true);
      },
    }),
  )
  async importDirectors(
    @UploadedFile() file: Express.Multer.File,
    @Query('chunkSize') chunkSize?: number,
  ) {
    const fullPath = join(process.cwd(), file.path);
    return await this.bulkImportService.startBulkImport(
      fullPath,
      ImportEntity.DIRECTOR,
      chunkSize ? parseInt(chunkSize.toString()) : 5000,
    );
  }

  /**
   * Importar movies desde CSV
   */
  @Post('import/movies')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) =>
          cb(null, Date.now() + '-' + file.originalname),
      }),
      fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(csv)$/)) {
          return cb(new BadRequestException('Solo archivos CSV permitidos'), false);
        }
        cb(null, true);
      },
    }),
  )
  async importMovies(
    @UploadedFile() file: Express.Multer.File,
    @Query('chunkSize') chunkSize?: number,
  ) {
    const fullPath = join(process.cwd(), file.path);
    return await this.bulkImportService.startBulkImport(
      fullPath,
      ImportEntity.MOVIE,
      chunkSize ? parseInt(chunkSize.toString()) : 5000,
    );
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