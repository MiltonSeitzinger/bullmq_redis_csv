import { Controller, Get } from '@nestjs/common';
import { MonitoringService } from './monitoring.service';

@Controller('metrics')
export class MetricsController {
	constructor(private readonly monitoringService: MonitoringService) {}

	@Get()
	async getMetrics() {
		return this.monitoringService.getMetrics();
	}
}
