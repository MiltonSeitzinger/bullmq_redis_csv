import { Queue } from 'bullmq';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BullmqProvider {
  public readonly csvQueue: Queue;

  constructor(
    private readonly configService: ConfigService,
  ) {
    this.csvQueue = new Queue('csv-processor', {
      connection: {
        host: this.configService.get('REDIS_HOST'),
        port: this.configService.get('REDIS_PORT'),
      },
    });
  }
}
