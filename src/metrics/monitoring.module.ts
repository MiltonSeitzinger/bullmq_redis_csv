import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MonitoringService } from './monitoring.service';
import { MonitorGateway } from './monitor.gateway';
import { SystemStatsService } from './system.service';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

@Module({
  imports: [
    ConfigModule,
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public', 'dashboard'),
      serveRoot: '/dashboard',
    }),
  ],
  providers: [MonitoringService, MonitorGateway, SystemStatsService],
  exports: [MonitoringService, MonitorGateway],
})
export class MonitoringModule {
  constructor(
    private readonly monitoring: MonitoringService,
    private readonly sys: SystemStatsService,
    private readonly gw: MonitorGateway,
  ) {
    // Inicializar Bull Board en puerto 3030
    this.monitoring.initializeBullBoard();
    
    // Inicializar system stats (CPU, RAM, etc.)
    this.sys.start(this.gw);
  }
}
