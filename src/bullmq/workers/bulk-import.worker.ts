import { Worker } from 'bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, QueryFailedError } from 'typeorm';
import { CsvReaderService } from '../../csv/services/csv-reader.service';
import { ImportEntity } from '../enum/entity.enum';
import { Genre } from 'src/genre/entities/genre.entity';
import { Country } from 'src/countries/entities/country.entity';
import { Actor } from 'src/actors/entities/actor.entity';
import { Director } from 'src/directors/entities/director.entity';
import { MovieEtlEntity } from 'src/movies/entities/movie.etl.entity';
import { MonitoringService } from 'src/metrics/monitoring.service';
import { MonitorGateway } from 'src/metrics/monitor.gateway';

@Injectable()
export class BulkImportWorker implements OnModuleInit {
  private cache = {
    country: new Map<number, Country>(),
    genre: new Map<number, Genre>(),
    director: new Map<number, Director>(),
    actor: new Map<number, Actor>(),
  };

  constructor(
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
    private readonly csvReader: CsvReaderService,
    private readonly monitoringService: MonitoringService,
    private readonly monitorGateway: MonitorGateway,
  ) {}

  async onModuleInit() {
    const connection = {
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
    };

    // ✅ Precargar las entidades base en memoria
    const [countries, genres, directors, actors] = await Promise.all([
      this.dataSource.getRepository(Country).find(),
      this.dataSource.getRepository(Genre).find(),
      this.dataSource.getRepository(Director).find(),
      this.dataSource.getRepository(Actor).find(),
    ]);

    this.cache.country = new Map(countries.map((c) => [c.id, c]));
    this.cache.genre = new Map(genres.map((g) => [g.id, g]));
    this.cache.director = new Map(directors.map((d) => [d.id, d]));
    this.cache.actor = new Map(actors.map((a) => [a.id, a]));

    console.log(`✅ Cache precargada:
      Countries: ${this.cache.country.size}
      Genres: ${this.cache.genre.size}
      Directors: ${this.cache.director.size}
      Actors: ${this.cache.actor.size}`);

    // 🚀 Crear worker BullMQ
    new Worker(
      'csv-imports',
      async (job) => await this.processBulkImport(job),
      { connection, concurrency: 5 },
    );

    console.log('✅ Bulk Import Worker iniciado (escuchando: csv-imports)');
  }

  private async processBulkImport(job: any) {
    const { filePath, entity, chunk, chunkSize } = job.data;
    const { chunkIndex, startLine, endLine, totalChunks } = chunk;
  
    // ⏱️ Métrica de tiempo de ejecución
    const start = Date.now();
    await job.updateProgress(0);
  
    try {
      // 1️⃣ Leer chunk CSV
      const records = await this.csvReader.readChunkFromFile(filePath, startLine, chunkSize);
      if (!records.length) {
        return { success: true, message: 'Chunk vacío', recordsProcessed: 0 };
      }
  
      await job.updateProgress(33);
  
      // 2️⃣ Transformar datos
      const entities = this.transformRecords(entity, records);
      const validEntities = entities.filter((e) =>
        entity === ImportEntity.MOVIE
          ? e.title && e.release_year && e.country_id && e.genre_id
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
      this.renderProgressBar(percent, chunkIndex + 1, totalChunks, entity);
      this.monitorGateway.emitProgress({
        percent: Math.round(((chunkIndex + 1) / totalChunks) * 100),
        currentChunk: chunkIndex + 1,
        totalChunks,
        inserted: validEntities.length, // o records.length, como prefieras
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
    } catch (error) {
      console.error(`❌ Error procesando chunk ${chunkIndex} de ${entity}:`, error.message);
      throw error;
    }
  }
  

  /**
   * 🔄 Transforma registros CSV en objetos insertables
   */
  private transformRecords(entity: ImportEntity, records: any[]): any[] {
    switch (entity) {
      case ImportEntity.COUNTRY:
      case ImportEntity.ACTOR:
      case ImportEntity.DIRECTOR:
      case ImportEntity.GENRE:
        return records.map((r) => ({ name: r.name?.trim() }));

      case ImportEntity.MOVIE:
        return records.map((r) => {
          // dd-mm-yyyy → Date
          let release_date: Date | null = null;
          if (r.release_date?.trim()) {
            const [day, month, year] = r.release_date.trim().split('-');
            release_date = new Date(`${year}-${month}-${day}`);
          }

          return {
            title: r.title?.trim() ?? '',
            release_year: parseInt(r.release_year) || null,
            release_date,
            country_id: this.cache.country.get(+r.country_id)?.id ?? null,
            genre_id: this.cache.genre.get(+r.genre_id)?.id ?? null,
            director_id: this.cache.director.get(+r.director_id)?.id ?? null,
            actor_id: this.cache.actor.get(+r.actor_id)?.id ?? null,
            budget_usd: r.budget_usd ? +r.budget_usd : null,
            us_box_office_usd: r.us_box_office_usd ? +r.us_box_office_usd : null,
            global_box_office_usd: r.global_box_office_usd ? +r.global_box_office_usd : null,
            opening_day_sales_usd: r.opening_day_sales_usd ? +r.opening_day_sales_usd : null,
            one_week_sales_usd: r.one_week_sales_usd ? +r.one_week_sales_usd : null,
            imdb_rating: r.imdb_rating ? +r.imdb_rating : null,
            rotten_tomatoes_score: r.rotten_tomatoes_score ? +r.rotten_tomatoes_score : null,
          };
        });

      default:
        throw new Error(`Unknown entity: ${entity}`);
    }
  }

  /**
   * 💾 Inserción masiva con transacción
   */
  private async bulkInsert(entity: ImportEntity, records: any[]): Promise<number> {
    const MAX_ROWS_PER_INSERT = 4000;
    let insertedCount = 0;
  
    // 🔹 Determinar la entidad correcta
    let EntityClass: any;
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
        EntityClass = MovieEtlEntity; // ⚡ entidad sin relaciones
        break;
      default:
        throw new Error(`Unknown entity: ${entity}`);
    }
  
    // 🚀 Sin transacción manual → modo autocommit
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
      } catch (err) {
        console.warn(`⚠️ Error SQL en lote ${i / MAX_ROWS_PER_INSERT + 1}: ${err.message}`);
        // No se aborta todo el proceso, solo salta el lote problemático
      }
    }
  
    return insertedCount;
  }
  

  /**
   * 🧭 Barra de progreso visual
   */
  private renderProgressBar(percent: number, current: number, total: number, entity: string) {
    const totalBars = 30;
    const filledBars = Math.round((percent / 100) * totalBars);
    const emptyBars = totalBars - filledBars;
    const bar = '█'.repeat(filledBars) + '░'.repeat(emptyBars);

    process.stdout.clearLine(0);
    process.stdout.cursorTo(0);
    process.stdout.write(`📊 [${bar}] ${percent}% - ${entity}`);
  }
}
