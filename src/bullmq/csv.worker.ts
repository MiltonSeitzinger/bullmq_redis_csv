import { Worker, QueueEvents } from 'bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import { parse } from 'csv-parse';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CsvWorker implements OnModuleInit {
  constructor(
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    const connection = {
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
    };

    new Worker(
      'csv-processor',
      async (job) => {
        const { filePath } = job.data;

        const totalRows = await this.countLines(filePath);
        console.log(`📁 Procesando archivo con ${totalRows} filas...\n`);

        let count = 0;

        await new Promise<void>((resolve, reject) => {
          fs.createReadStream(filePath)
            .pipe(parse({ columns: true, skip_empty_lines: true }))
            .on('data', async () => {
              count++;

              if (count % 10000 === 0 || count === totalRows) {
                const percent = Math.round((count / totalRows) * 100);
                await job.updateProgress(percent);
                this.renderProgressBar(percent);
              }
            })
            .on('end', () => {
              this.renderProgressBar(100);
              console.log('\n✅ Procesamiento completo!');
              resolve();
            })
            .on('error', reject);
        });

        return { rowsProcessed: count, totalRows };
      },
      { connection },
    );

    const events = new QueueEvents('csv-processor', { connection });
    await events.waitUntilReady();

    events.on('completed', ({ jobId, returnvalue }) => {
      console.log(`\n🎉 Job ${jobId} completado:`, returnvalue);
    });

    events.on('failed', ({ jobId, failedReason }) => {
      console.error(`\n❌ Job ${jobId} falló: ${failedReason}`);
    });
  }

  private async countLines(filePath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      let lines = 0;
      const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
  
      stream.on('data', (chunk) => {
        for (let i = 0; i < chunk.length; i++) {
          if (chunk[i] === '\n') lines++;
        }
      });
  
      stream.on('end', () => resolve(lines - 1)); // -1 header
      stream.on('error', reject);
    });
  }
  
  private renderProgressBar(percent: number) {
    const totalBars = 30;
    const filledBars = Math.round((percent / 100) * totalBars);
    const emptyBars = totalBars - filledBars;
  
    const bar = '█'.repeat(filledBars) + '░'.repeat(emptyBars);
  
    process.stdout.clearLine(0);
    process.stdout.cursorTo(0);
    process.stdout.write(`📊 [${bar}] ${percent}%`);
  }
}
