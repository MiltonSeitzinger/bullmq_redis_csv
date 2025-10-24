import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RedisOptions, Worker, Job } from 'bullmq';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

import { BulkImportJobData, BulkImportResult } from '../interface/bullmq.interface';
import { CsvReaderService } from '../../csv/services/csv-reader.service';
import { MovieEtlEntity } from '../../movies/entities/movie.etl.entity';
import { MonitoringService } from '../../metrics/monitoring.service';
import { Director } from '../../directors/entities/director.entity';
import { Country } from '../../countries/entities/country.entity';
import { MonitorGateway } from '../../metrics/monitor.gateway';
import { BULLMQ_WORKER_OPTIONS } from '../const/bull.const';
import { Actor } from '../../actors/entities/actor.entity';
import { Genre } from '../../genre/entities/genre.entity';
import { ImportEntity } from '../enum/entity.enum';


@Injectable()
export class BulkImportWorker implements OnModuleInit {
  private readonly logger: Logger;
  private worker: Worker<BulkImportJobData>;

  constructor(
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
    private readonly csvReader: CsvReaderService,
    private readonly monitoringService: MonitoringService,
    private readonly monitorGateway: MonitorGateway,
  ) {
    this.logger = new Logger(BulkImportWorker.name);
  }

  getWorker(): Worker<BulkImportJobData> {
    return this.worker;
  }

  async onModuleInit() {
    const connection: RedisOptions = {
      host: this.configService.get<string>('REDIS_HOST')!,
      port: this.configService.get<number>('REDIS_PORT')!,
    };

    this.worker = new Worker<BulkImportJobData>(
      BULLMQ_WORKER_OPTIONS.csv,
      async (job) => await this.processBulkImport(job),
      { connection, concurrency: 5 },
    );

    this.logger.log(`✅ Bulk Import Worker iniciado (escuchando: ${BULLMQ_WORKER_OPTIONS.csv})`);
  }

  /**
   * ⚙️ Procesa un chunk del archivo CSV y realiza la inserción
   */
  private async processBulkImport(job: Job<BulkImportJobData>): Promise<BulkImportResult> {
    const { filePath, entity, chunk, chunkSize } = job.data;
    const { chunkIndex, startLine, totalChunks } = chunk;

    const start = Date.now();
    await job.updateProgress(0);

    try {
      // 1️⃣ Leer chunk CSV
      const records = await this.csvReader.readChunkFromFile(filePath, startLine, chunkSize);
      if (!records.length) {
        return {
          success: true,
          entity,
          chunkIndex,
          recordsProcessed: 0,
          recordsInserted: 0,
          duration: 0,
          message: 'Chunk vacío',
        };
      }

      await job.updateProgress(33);

      // 2️⃣ Transformar datos
      const entities = this.transformRecords(entity, records as Record<string, any>[]);
      const validEntities = entities.filter((e) =>
        entity === ImportEntity.MOVIE
          ? e.title && e.release_year && e.country_id && e.genre_id && e.director_id && e.actor_id && e.budget_usd && e.us_box_office_usd && e.global_box_office_usd && e.opening_day_sales_usd && e.one_week_sales_usd && e.imdb_rating && e.rotten_tomatoes_score
          : e.name,
      );

      await job.updateProgress(66);

      // 3️⃣ Inserción masiva
      const inserted = await this.bulkInsert(entity, validEntities);

      // 4️⃣ Actualizar métricas Prometheus
      const elapsedSeconds = (Date.now() - start) / 1000;
      this.monitoringService.processedRecords.inc(inserted);
      this.monitoringService.chunkDuration.observe(elapsedSeconds);

      // 5️⃣ Emitir progreso a WebSocket
      const percent = Math.round(((chunkIndex + 1) / totalChunks) * 100);
      this.monitorGateway.emitProgress({
        percent,
        currentChunk: chunkIndex + 1,
        totalChunks,
        inserted,
      });

      // 6️⃣ Actualizar progreso en BullMQ y consola
      await job.updateProgress(100);
      this.renderProgressBar(percent, entity);
      this.monitorGateway.emitProgress({
        percent: Math.round(((chunkIndex + 1) / totalChunks) * 100),
        currentChunk: chunkIndex + 1,
        totalChunks,
        inserted: validEntities.length,
        duration: (Date.now() - start) / 1000,
      });

      return {
        success: true,
        entity,
        chunkIndex,
        recordsProcessed: records.length,
        recordsInserted: inserted,
        duration: elapsedSeconds,
      };
    } catch (error: unknown) {
      this.logger.error(`❌ Error procesando chunk ${chunkIndex} de ${entity}:`, (error as Error).message, error);
      throw error;
    }
  }

  /**
   * 🔄 Transforma registros CSV en objetos insertables
   */
  private transformRecords(entity: ImportEntity, records: Record<string, any>[]): any[] {
    switch (entity) {
      case ImportEntity.COUNTRY:
      case ImportEntity.ACTOR:
      case ImportEntity.DIRECTOR:
      case ImportEntity.GENRE:
        return records.map((otherEntity) => ({ name: otherEntity['name']?.trim() }));

      case ImportEntity.MOVIE:
        return records.map((movie) => {
          let release_date: Date | null = null;
          if (movie['release_date']?.trim()) {
            const [day, month, year] = movie['release_date'].trim().split('-');
            release_date = new Date(`${year}-${month}-${day}`);
          }

          return {
            title: movie['title']?.trim(),       
            release_year: parseInt(movie['release_year']),
            release_date,
            country_id: parseInt(movie['country_id']),
            genre_id: parseInt(movie['genre_id']),
            director_id: parseInt(movie['director_id']),
            actor_id: parseInt(movie['actor_id']),
            budget_usd: +movie['budget_usd'],
            us_box_office_usd: +movie['us_box_office_usd'],
            global_box_office_usd: +movie['global_box_office_usd'],
            opening_day_sales_usd: +movie['opening_day_sales_usd'],
            one_week_sales_usd: +movie['one_week_sales_usd'],
            imdb_rating: +movie['imdb_rating'],
            rotten_tomatoes_score: +movie['rotten_tomatoes_score'],
          };
        });

      default:
        throw new Error(`Unknown entity: ${entity}`);
    }
  }

  /**
   * 💾 Inserción masiva con transacción
   */
  private async bulkInsert(entity: ImportEntity, records: object[]): Promise<number> {
    const MAX_ROWS_PER_INSERT = this.configService.get<number>('MAX_ROWS_PER_INSERT')!;
    let insertedCount = 0;

    let EntityClass: typeof Country | typeof Actor | typeof Director | typeof Genre | typeof MovieEtlEntity;

    switch (entity) {
      case ImportEntity.COUNTRY:
        EntityClass = Country;
        break;
      case ImportEntity.ACTOR:
        EntityClass = Actor;
        break;
      case ImportEntity.DIRECTOR:
        EntityClass = Director;
        break;
      case ImportEntity.GENRE:
        EntityClass = Genre;
        break;
      case ImportEntity.MOVIE:
        EntityClass = MovieEtlEntity;
        break;
      default:
        throw new Error(`Unknown entity: ${entity}`);
    }

    for (let i = 0; i < records.length; i += MAX_ROWS_PER_INSERT) {
      const slice = records.slice(i, i + MAX_ROWS_PER_INSERT);
      if (!slice.length) continue;

      try {
        const result = await this.dataSource
          .createQueryBuilder()
          .insert()
          .into(EntityClass)
          .values(slice)
          .orIgnore()
          .execute();

        insertedCount += result.identifiers.length;
      } catch (error: unknown) {
        this.logger.warn(`⚠️ Error SQL en lote ${i / MAX_ROWS_PER_INSERT + 1}: ${(error as Error).message}`);
      }
    }

    return insertedCount;
  }

  /**
   * 🧭 Barra de progreso visual
   */
  private renderProgressBar(percent: number, entity: ImportEntity) {
    const totalBars = 30;
    const filledBars = Math.round((percent / 100) * totalBars);
    const emptyBars = totalBars - filledBars;
    const bar = '█'.repeat(filledBars) + '░'.repeat(emptyBars);

    process.stdout.clearLine(0);
    process.stdout.cursorTo(0);
    process.stdout.write(`📊 [${bar}] ${percent}% - ${entity.toString()}`);
  }
}
