import { Injectable } from '@nestjs/common';
import { BullmqProvider } from '../../bullmq/bullmq.provider';
import { CsvReaderService } from './csv-reader.service';
import { ImportProgress } from '../interfaces/import-progress.interface';
import { ImportEntity } from '../../bullmq/enum/entity.enum';



@Injectable()
export class BulkImportService {
  constructor(
    private readonly bullmq: BullmqProvider,
    private readonly csvReader: CsvReaderService,
  ) {}

  /**
   * Inicia el proceso de importación por chunks
   */
  async startBulkImport(
    filePath: string,
    entity: ImportEntity,
    chunkSize: number = 5000,
  ) {
    console.log(`📂 Iniciando importación masiva de ${entity}...`);
    console.log(`📁 Archivo: ${filePath}`);
    console.log(`📦 Tamaño de chunk: ${chunkSize}`);

    // Verificar que el archivo existe
    if (!this.csvReader.fileExists(filePath)) {
      throw new Error(`Archivo no encontrado: ${filePath}`);
    }

    // Obtener información de chunks
    const chunks = await this.csvReader.getChunkInfo(filePath, chunkSize);
    const totalLines = chunks[chunks.length - 1].endLine;

    console.log(`📊 Total de registros: ${totalLines.toLocaleString()}`);
    console.log(`📦 Total de chunks: ${chunks.length}`);

    // Crear un job por cada chunk
    const jobs = chunks.map((chunk) => ({
      name: `import-${entity}-chunk`,
      data: {
        filePath,
        entity,
        chunk,
        chunkSize,
      },
      opts: {
        attempts: 3,
        backoff: {
          type: 'exponential' as const,
          delay: 2000,
        },
        removeOnComplete: 100,
        removeOnFail: false,
      },
    }));

    // Agregar todos los jobs en batch
    const queueName = `${entity}-import`;
    const queue = this.getQueueByEntity(entity);
    await queue.addBulk(jobs);

    return {
      message: `Importación de ${entity} iniciada`,
      entity,
      totalRecords: totalLines,
      totalChunks: chunks.length,
      chunkSize,
      queueName,
      estimatedTime: this.estimateTime(totalLines, chunkSize),
    };
  }

  /**
   * Obtiene el progreso de la importación
   */
  async getImportProgress(entity: ImportEntity): Promise<ImportProgress> {
    const queue = this.getQueueByEntity(entity);

    const counts = await queue.getJobCounts(
      'waiting',
      'active',
      'completed',
      'failed',
    );

    const total =
      counts.waiting + counts.active + counts.completed + counts.failed;
    const progress = total > 0 ? Math.round((counts.completed / total) * 100) : 0;

    // Estimar tiempo restante
    let estimatedTimeRemaining: string | undefined;
    if (counts.active > 0 || counts.waiting > 0) {
      const remaining = counts.waiting + counts.active;
      const secondsPerJob = 2;
      const totalSeconds = remaining * secondsPerJob;
      estimatedTimeRemaining = this.formatTime(totalSeconds);
    }

    return {
      entity,
      progress,
      waiting: counts.waiting,
      active: counts.active,
      completed: counts.completed,
      failed: counts.failed,
      total,
      estimatedTimeRemaining,
    };
  }

  /**
   * Obtiene la cola según la entidad
   */
  private getQueueByEntity(entity: ImportEntity) {
    switch (entity) {
      case ImportEntity.GENRE:
        return this.bullmq.genreQueue;
      default:
        throw new Error(`Unknown entity: ${entity}`);
    }
  }

  /**
   * Estima tiempo de procesamiento
   */
  private estimateTime(totalRecords: number, chunkSize: number): string {
    const totalChunks = Math.ceil(totalRecords / chunkSize);
    const secondsPerChunk = 2;
    const totalSeconds = totalChunks * secondsPerChunk;
    return this.formatTime(totalSeconds);
  }

  /**
   * Formatea segundos a string legible
   */
  private formatTime(seconds: number): string {
    if (seconds < 60) {
      return `~${seconds} segundos`;
    } else if (seconds < 3600) {
      return `~${Math.ceil(seconds / 60)} minutos`;
    } else {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.ceil((seconds % 3600) / 60);
      return `~${hours}h ${minutes}m`;
    }
  }
}