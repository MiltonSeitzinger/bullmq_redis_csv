import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' } })
export class MonitorGateway {
  @WebSocketServer() server: Server | null = null;
  private readonly logger = new Logger(MonitorGateway.name);

  private isReady = false;

  afterInit(server: Server) {
    this.server = server;
    this.isReady = true;
    this.logger.log('📡 WebSocket Monitoring Gateway listo');
  }

  // Espera a que el servidor esté listo antes de emitir
  private safeEmit(event: string, data: any) {
    if (this.isReady && this.server) {
      this.server.emit(event, data);
    } else {
      this.logger.warn(`⚠️ Intento de emitir "${event}" antes de que el WebSocket esté listo.`);
    }
  }

  emitProgress(data: any) {
    this.safeEmit('progress', data);
  }

  emitRate(data: any) {
    this.safeEmit('rate', data);
  }

  emitSysStats(data: any) {
    this.safeEmit('sys', data);
  }
}
