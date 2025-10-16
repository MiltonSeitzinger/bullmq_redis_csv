import { Worker, QueueEvents } from 'bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import { parse } from 'csv-parse';

// 🔹 Función para contar filas del archivo
async function countLines(filePath: string): Promise<number> {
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

// 🔹 Función para mostrar barra de progreso
function renderProgressBar(percent: number) {
  const totalBars = 30; // ancho de la barra (cambiar si querés más detalle)
  const filledBars = Math.round((percent / 100) * totalBars);
  const emptyBars = totalBars - filledBars;

  const bar = '█'.repeat(filledBars) + '░'.repeat(emptyBars);

  process.stdout.clearLine(0); // limpia la línea
  process.stdout.cursorTo(0); // vuelve al inicio
  process.stdout.write(`📊 [${bar}] ${percent}%`);
}

@Injectable()
export class CsvWorker implements OnModuleInit {
  async onModuleInit() {
    const connection = { host: '127.0.0.1', port: 6379 };

    // Worker que procesa los jobs de la cola
    new Worker(
      'csv-processor',
      async (job) => {
        const { filePath } = job.data;

        const totalRows = await countLines(filePath);
        console.log(`📁 Procesando archivo con ${totalRows} filas...\n`);

        let count = 0;

        await new Promise<void>((resolve, reject) => {
          fs.createReadStream(filePath)
            .pipe(parse({ columns: true, skip_empty_lines: true }))
            .on('data', async () => {
              count++;

              if (count % 10000 === 0 || count === totalRows) {
                const percent = Math.round((count / totalRows) * 100);
                await job.updateProgress(percent); // guarda en Redis
                renderProgressBar(percent); // muestra barra en consola
              }
            })
            .on('end', () => {
              renderProgressBar(100);
              console.log('\n✅ Procesamiento completo!');
              resolve();
            })
            .on('error', reject);
        });

        return { rowsProcessed: count, totalRows };
      },
      { connection },
    );

    // Eventos
    const events = new QueueEvents('csv-processor', { connection });
    await events.waitUntilReady();

    events.on('completed', ({ jobId, returnvalue }) => {
      console.log(`\n🎉 Job ${jobId} completado:`, returnvalue);
    });

    events.on('failed', ({ jobId, failedReason }) => {
      console.error(`\n❌ Job ${jobId} falló: ${failedReason}`);
    });
  }
}
