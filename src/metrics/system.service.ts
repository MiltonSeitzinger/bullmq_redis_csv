import { Injectable, Logger } from '@nestjs/common';
import * as os from 'os';
import { MonitorGateway } from './monitor.gateway';

@Injectable()
export class SystemStatsService {
  private readonly logger = new Logger(SystemStatsService.name);
  private timer?: NodeJS.Timeout;

  start(gateway: MonitorGateway) {
    if (this.timer) return; // evitar duplicado

    const cores = os.cpus().length;
    let prevUsage = process.cpuUsage();
    let prevTime = Date.now();

    this.timer = setInterval(() => {
      // 🧮 CPU %
      const now = Date.now();
      const usage = process.cpuUsage(prevUsage);
      const elapsedMs = Math.max(1, now - prevTime);

      // CPU usada en milisegundos → porcentaje (sumando user + system)
      const rawCpuPct = ((usage.user + usage.system) / 1000 / elapsedMs) * 100;
      // Normalizado por número de núcleos
      const cpuPct = Math.min(100, rawCpuPct / cores);

      prevUsage = process.cpuUsage();
      prevTime = now;

      // 🧠 Memoria
      const mem = process.memoryUsage();
      const rssMB = Math.round(mem.rss / 1024 / 1024);
      const heapMB = Math.round(mem.heapUsed / 1024 / 1024);

      // 📊 Load average
      const load = os.loadavg().map((n) => +n.toFixed(2)) as [number, number, number];

      // (💾 Disco: placeholder, para implementar si necesitás leer de /proc/diskstats)
      const diskReadMBs = 0;
      const diskWriteMBs = 0;

      // 🚀 Emitir métricas actualizadas
      gateway.emitSysStats({
        cpu: +cpuPct.toFixed(2),
        rssMB,
        heapMB,
        load,
        diskReadMBs,
        diskWriteMBs,
      });
    }, 2000);

    this.logger.log(`📈 SystemStatsService emitiendo métricas cada 2s (cores: ${cores})`);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }
}
