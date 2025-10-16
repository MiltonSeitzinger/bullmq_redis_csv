import { Queue } from 'bullmq';
import { Injectable } from '@nestjs/common';

@Injectable()
export class BullmqProvider {
  public readonly csvQueue: Queue;

  constructor() {
    this.csvQueue = new Queue('csv-processor', {
      connection: {
        host: '127.0.0.1',
        port: 6379,
      },
    });
  }
}
