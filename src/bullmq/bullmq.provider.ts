import { Queue } from 'bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BullmqProvider implements OnModuleInit {
  public readonly csvQueue: Queue;
  public readonly genreQueue: Queue;
  public readonly actorQueue: Queue;
  public readonly directorQueue: Queue;
  public readonly movieQueue: Queue;

  constructor(private readonly configService: ConfigService) {
    const connection = {
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
    };

    const defaultJobOptions = {
      attempts: 3,
      backoff: {
        type: 'exponential' as const,
        delay: 2000,
      },
      removeOnComplete: 100,
      removeOnFail: false,
    };

    // Cola para procesar CSVs (imports masivos)
    this.genreQueue = new Queue('genre-import', {
      connection,
      defaultJobOptions,
    });

  }

  async onModuleInit() {
    console.log('✅ BullMQ Queues inicializadas');
  }

  /**
   * Obtiene estadísticas de todas las colas
   */
  async getAllQueuesStats() {
    const queues = [
      { name: 'genre-import', queue: this.genreQueue },
    ];

    const stats = await Promise.all(
      queues.map(async ({ name, queue }) => {
        const counts = await queue.getJobCounts(
          'waiting',
          'active',
          'completed',
          'failed',
        );
        return { name, ...counts };
      }),
    );

    return stats;
  }
}