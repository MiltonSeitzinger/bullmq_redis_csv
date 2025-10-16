import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { BullmqProvider } from '../bullmq/bullmq.provider';
import { join } from 'path';
import { parse } from 'csv-parse';
import * as fs from 'fs';

@Controller('csv')
export class CsvController {
  constructor(private readonly bullmq: BullmqProvider) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) =>
          cb(null, Date.now() + '-' + file.originalname),
      }),
    }),
  )
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    const fullPath = join(process.cwd(), file.path);
    console.log('Archivo guardado en:', fullPath);

    await this.bullmq.csvQueue.add('processCSV', { filePath: fullPath });

    return {
      message: 'CSV encolado para procesamiento',
      savedAs: file.filename,
    };
  }

  @Post('process-direct')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) =>
          cb(null, Date.now() + '-' + file.originalname),
      }),
    }),
  )
  async processDirect(@UploadedFile() file: Express.Multer.File) {
    const filePath = file.path;
    console.log('📂 Procesando directo el archivo:', filePath);

    const start = Date.now();
    let count = 0;

    await new Promise<void>((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(parse({ columns: true, skip_empty_lines: true }))
        .on('data', () => {
          count++;
        })
        .on('end', () => {
          console.log(`✅ Procesado directo: ${count} filas`);
          resolve();
        })
        .on('error', reject);
    });

    const duration = (Date.now() - start) / 1000;

    return {
      message: '✅ Procesamiento directo terminado',
      rowsProcessed: count,
      timeSeconds: duration,
    };
  }
}
