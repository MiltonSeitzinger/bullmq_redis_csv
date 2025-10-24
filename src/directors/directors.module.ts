import { Module } from '@nestjs/common';
import { DirectorsService } from './directors.service';
import { DirectorsController } from './directors.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Director } from './entities/director.entity';
import { BullmqModule } from 'src/bullmq/bullmq.module';

@Module({
	imports: [TypeOrmModule.forFeature([Director]), BullmqModule],
	controllers: [DirectorsController],
	providers: [DirectorsService],
	exports: [DirectorsService]
})
export class DirectorsModule {}
