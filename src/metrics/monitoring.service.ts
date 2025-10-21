import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { ExpressAdapter } from '@bull-board/express';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import * as express from 'express';

import * as client from 'prom-client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MonitoringService {
  private readonly logger = new Logger(MonitoringService.name);
  private readonly registry = new client.Registry();

  public processedRecords: client.Counter<string>;
  public chunkDuration: client.Histogram<string>;

  constructor(private readonly configService: ConfigService) {
    // ✅ Counter: reutilizar si ya existe
    const existingProcessed = client.register.getSingleMetric('etl_records_processed_total');
    this.processedRecords =
      (existingProcessed as client.Counter<string>) ||
      new client.Counter({
        name: 'etl_records_processed_total',
        help: 'Número total de registros procesados exitosamente',
      });

    // ✅ Histogram: reutilizar si ya existe
    const existingDuration = client.register.getSingleMetric('etl_chunk_duration_seconds');
    this.chunkDuration =
      (existingDuration as client.Histogram<string>) ||
      new client.Histogram({
        name: 'etl_chunk_duration_seconds',
        help: 'Duración del procesamiento de cada chunk',
        buckets: [0.5, 1, 2, 5, 10, 30],
      });

    // ✅ Registrar métricas locales
    this.registry.registerMetric(this.processedRecords);
    this.registry.registerMetric(this.chunkDuration);
  }

  async initializeBullBoard() {
    const redisHost = this.configService.get('REDIS_HOST') || 'localhost';
    const redisPort = this.configService.get('REDIS_PORT') || 6379;

    const serverAdapter = new ExpressAdapter();
    serverAdapter.setBasePath('/admin/queues');

    const csvQueue = new Queue('csv-imports', {
      connection: { host: redisHost, port: redisPort },
    });

    createBullBoard({
      queues: [new BullMQAdapter(csvQueue)],
      serverAdapter,
    });

    const app = express();
    app.use('/admin/queues', serverAdapter.getRouter());

    // 🔹 Endpoint de métricas Prometheus
    app.get('/metrics', async (_req, res) => {
      res.set('Content-Type', this.registry.contentType);
      res.end(await this.registry.metrics());
    });

    const port = 3030;
    app.listen(port, () => {
      this.logger.log(
        `✅ Bull Board: http://localhost:${port}/admin/queues
✅ Prometheus: http://localhost:${port}/metrics`,
      );
    });

    // 🔹 Registrar métricas por defecto (CPU, RAM, etc.)
    client.collectDefaultMetrics({ register: this.registry });
  }

  getMetrics() {
    return this.registry.metrics();
  }
  
}
