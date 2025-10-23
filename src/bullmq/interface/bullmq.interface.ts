import { ImportEntity } from "../enum/entity.enum";

/**
 * 📦 Tipo de datos recibidos por cada Job
 */
export interface BulkImportJobData {
  filePath: string;
  entity: ImportEntity;
  chunk: {
    chunkIndex: number;
    startLine: number;
    totalChunks: number;
  };
  chunkSize: number;
}

/**
 * 📦 Tipo de resultado devuelto por cada Job procesado
 */
export interface BulkImportResult {
  success: boolean;
  entity: ImportEntity;
  chunkIndex: number;
  recordsProcessed: number;
  recordsInserted: number;
  duration: number;
  message?: string;
}
