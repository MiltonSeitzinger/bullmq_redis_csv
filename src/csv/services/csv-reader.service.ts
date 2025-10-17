import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import { parse } from 'csv-parse';
import { ChunkInfo } from '../interfaces/chunk-info.interface';

@Injectable()
export class CsvReaderService {

  async countLinesFromFile(filePath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      let lines = 0;
      const stream = fs.createReadStream(filePath, { encoding: 'utf8' });

      stream.on('data', (chunk) => {
        for (let i = 0; i < chunk.length; i++) {
          if (chunk[i] === '\n') lines++;
        }
      });

      stream.on('end', () => resolve(lines - 1));
      stream.on('error', reject);
    });
  }


  async readChunkFromFile<T>(
    filePath: string,
    startLine: number,
    chunkSize: number,
  ): Promise<T[]> {
    return new Promise((resolve, reject) => {
      const results: T[] = [];
      let currentLine = 0;
      const endLine = startLine + chunkSize;

      const stream = fs
        .createReadStream(filePath)
        .pipe(parse({ columns: true, skip_empty_lines: true }));

      stream.on('data', (row) => {
        currentLine++;

        // Saltar hasta llegar al startLine
        if (currentLine <= startLine) {
          return;
        }

        // Leer el chunk
        if (currentLine > startLine && currentLine <= endLine) {
          results.push(row as T);
        }

        // Detener cuando se complete el chunk
        if (currentLine > endLine) {
          stream.destroy();
        }
      });

      stream.on('end', () => resolve(results));
      stream.on('error', reject);
      stream.on('close', () => {
        if (results.length > 0) {
          resolve(results);
        }
      });
    });
  }

  /**
   * Calcula información de chunks para un archivo
   */
  async getChunkInfo(filePath: string, chunkSize: number): Promise<ChunkInfo[]> {
    const totalLines = await this.countLinesFromFile(filePath);
    const totalChunks = Math.ceil(totalLines / chunkSize);

    const chunks: ChunkInfo[] = [];

    for (let i = 0; i < totalChunks; i++) {
      chunks.push({
        chunkIndex: i,
        startLine: i * chunkSize,
        endLine: Math.min((i + 1) * chunkSize, totalLines),
        totalChunks,
      });
    }

    return chunks;
  }

  /**
   * Verifica si un archivo existe
   */
  fileExists(filePath: string): boolean {
    return fs.existsSync(filePath);
  }

  /**
   * Elimina un archivo
   */
  deleteFile(filePath: string): void {
    if (this.fileExists(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}