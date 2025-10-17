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

    console.log(
      `📦 Procesando ${entity} - Chunk ${chunkIndex + 1}/${totalChunks} (líneas ${startLine}-${endLine})`,
    );

    await job.updateProgress(0);

    try {
      // 1. Leer chunk del CSV
      const records = await this.csvReader.readChunkFromFile(filePath, startLine, chunkSize);
      console.log(`✅ Leídos ${records.length} registros del chunk ${chunkIndex}`);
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
      await job.updateProgress(66);

      // 3. Bulk insert en DB
      const inserted = await this.bulkInsert(entity, entities);
      await job.updateProgress(100);

      console.log(
        `✅ Chunk ${chunkIndex + 1}/${totalChunks} completado: ${inserted} registros insertados`,
      );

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
      default:
        throw new Error(`Unknown entity: ${entity}`);
    }
  }

  /**
   * Bulk insert optimizado con TypeORM
   */
  private async bulkInsert(entity: ImportEntity, records: any[]): Promise<number> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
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
        default:
          throw new Error(`Unknown entity: ${entity}`);
      }

      const result = await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into(EntityClass)
        .values(records)
        .orIgnore()
        .execute();

      return result.identifiers.length;
    } catch (error) {
      console.error(`Error en bulk insert de ${entity}:`, error.message);
      if (error instanceof QueryFailedError && error.message.includes('duplicate key value violates unique constraint')) {
        console.warn(`Ignorando duplicado: ${error.message}`);
        return 0;
      }
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}