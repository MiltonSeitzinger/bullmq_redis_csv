import { Worker } from 'bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { CsvReaderService } from '../../csv/services/csv-reader.service';
import { ImportEntity } from '../enum/entity.enum';
import { Genre } from 'src/genre/entities/genre.entity';
import { QueryFailedError } from 'typeorm';
import { Country } from 'src/countries/entities/country.entity';
import { Actor } from 'src/actors/entities/actor.entity';
import { Director } from 'src/directors/entities/director.entity';
import { Movie } from 'src/movies/entities/movie.entity';
import IORedis from 'ioredis';

@Injectable()
export class BulkImportWorker implements OnModuleInit {
  constructor(
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
    private readonly csvReader: CsvReaderService,
  ) {}

  async onModuleInit() {
    const connection = {
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
    };

    // Worker escucha la cola 'csv-imports'
    new Worker(
      'csv-imports',
      async (job) => {
        return await this.processBulkImport(job);
      },
      {
        connection,
        concurrency: 5,
      },
    );

    console.log('✅ Bulk Import Worker iniciado (escuchando: csv-imports)');
  }

  private async processBulkImport(job: any) {
    const { filePath, entity, chunk, chunkSize } = job.data;
    const { chunkIndex, startLine, endLine, totalChunks } = chunk;

    await job.updateProgress(0);

    try {
      // 1. Leer chunk del CSV
      const records = await this.csvReader.readChunkFromFile(filePath, startLine, chunkSize);      
      await job.updateProgress(33);

      if (records.length === 0) {
        return {
          success: true,
          entity,
          chunkIndex,
          recordsProcessed: 0,
          recordsInserted: 0,
          message: 'Chunk vacío',
        };
      }

      // 2. Transformar datos
      const entities = this.transformRecords(entity, records);
      
      // Filtrar registros inválidos (sin datos obligatorios)
      const validEntities = entities.filter((e) => {
        if (entity === ImportEntity.MOVIE) {
          return e.title && e.release_year && e.release_date && 
                 e.country_id && e.genre_id && e.director_id && e.actor_id;
        }
        return e.name; // Para otras entidades
      });

      
      await job.updateProgress(66);

      // 3. Bulk insert en DB
      const inserted = await this.bulkInsert(entity, validEntities);
      await job.updateProgress(100);

      // Calcular y mostrar progreso
      const overallProgress = Math.round(((chunkIndex + 1) / totalChunks) * 100);
      this.renderProgressBar(overallProgress, chunkIndex + 1, totalChunks, entity);
      

      return {
        success: true,
        entity,
        chunkIndex,
        recordsProcessed: records.length,
        recordsInserted: inserted,
      };
    } catch (error) {
      console.error(
        `❌ Error procesando chunk ${chunkIndex} de ${entity}:`,
        error.message,
      );
      throw error;
    }
  }

  /**
   * Transforma registros CSV en entidades
   */
  private transformRecords(entity: ImportEntity, records: any[]): any[] {
    switch (entity) {
      case ImportEntity.GENRE:
        return records.map((r) => ({
          name: r.name?.trim(),
        }));
      case ImportEntity.COUNTRY:
        return records.map((r) => ({
          name: r.name?.trim(),
        }));

      case ImportEntity.ACTOR:
        return records.map((r) => ({
          name: r.name?.trim(),
        }));
      case ImportEntity.DIRECTOR:
        return records.map((r) => ({
          name: r.name?.trim(),
        }));
      case ImportEntity.MOVIE:
        return records.map((r) => {
          // Parsear fecha (formato: dd-mm-yyyy a yyyy-mm-dd)
          let release_date = null;
          if (r.release_date && r.release_date.trim()) {
            const [day, month, year] = r.release_date.trim().split('-');
            release_date = new Date(`${year}-${month}-${day}`);
          }

          return {
            title: r.title?.trim() || '',
            release_year: parseInt(r.release_year) || null,
            release_date: release_date,
            country_id: parseInt(r.country_id) || null,
            genre_id: parseInt(r.genre_id) || null,
            director_id: parseInt(r.director_id) || null,
            actor_id: parseInt(r.actor_id) || null,
            budget_usd: r.budget_usd ? parseFloat(r.budget_usd) : null,
            us_box_office_usd: r.us_box_office_usd ? parseFloat(r.us_box_office_usd) : null,
            global_box_office_usd: r.global_box_office_usd ? parseFloat(r.global_box_office_usd) : null,
            opening_day_sales_usd: r.opening_day_sales_usd ? parseFloat(r.opening_day_sales_usd) : null,
            one_week_sales_usd: r.one_week_sales_usd ? parseFloat(r.one_week_sales_usd) : null,
            imdb_rating: r.imdb_rating ? parseFloat(r.imdb_rating) : null,
            rotten_tomatoes_score: r.rotten_tomatoes_score ? parseInt(r.rotten_tomatoes_score) : null,
          };
        });
      default:
        throw new Error(`Unknown entity: ${entity}`);
    }
  }

  /**
   * Bulk insert optimizado con TypeORM
   */
  private async bulkInsert(entity: ImportEntity, records: any[]): Promise<number> {
     const MAX_ROWS_PER_INSERT = 20000; // Aumentar tamaño de sub-lote
    let insertedCount = 0;
  
    // 🔹 Determinar clase de entidad
    let EntityClass;
    switch (entity) {
      case ImportEntity.GENRE:
        EntityClass = Genre;
        break;
      case ImportEntity.COUNTRY:
        EntityClass = Country;
        break;
      case ImportEntity.ACTOR:
        EntityClass = Actor;
        break;
      case ImportEntity.DIRECTOR:
        EntityClass = Director;
        break;
      case ImportEntity.MOVIE:
        EntityClass = Movie;
        break;
      default:
        throw new Error(`Unknown entity: ${entity}`);
    }
     
     // 🚀 Un solo QueryRunner para todo el chunk (más eficiente)
     const queryRunner = this.dataSource.createQueryRunner();
     await queryRunner.connect();
     
     try {
       // Iniciar transacción para todo el chunk
       await queryRunner.startTransaction();
       
       for (let i = 0; i < records.length; i += MAX_ROWS_PER_INSERT) {
         const slice = records.slice(i, i + MAX_ROWS_PER_INSERT);
         if (slice.length === 0) continue;

         const result = await queryRunner.manager
           .createQueryBuilder()
           .insert()
           .into(EntityClass)
           .values(slice)
           .orIgnore()
           .execute();

         // PostgreSQL devuelve affectedRows en result.raw
         const actuallyInserted = result.raw?.affectedRows || result.identifiers.length;
         insertedCount += actuallyInserted;
       }
       
       // COMMIT final para todo el chunk
       await queryRunner.commitTransaction();
       
     } catch (err) {
       // ROLLBACK en caso de error
       await queryRunner.rollbackTransaction();
       console.error(`⚠️ Error en chunk de ${entity}: ${err.message}`);
       throw err;
     } finally {
       await queryRunner.release();
     }
  
     return insertedCount;
  }
  
  

  /**
   * Renderiza barra de progreso en consola
   */
  private renderProgressBar(percent: number, current: number, total: number, entity: string) {
    const totalBars = 30;
    const filledBars = Math.round((percent / 100) * totalBars);
    const emptyBars = totalBars - filledBars;

    const bar = '█'.repeat(filledBars) + '░'.repeat(emptyBars);

    process.stdout.clearLine(0);
    process.stdout.cursorTo(0);
    process.stdout.write(`📊 [${bar}] ${percent}%`);
    }
}