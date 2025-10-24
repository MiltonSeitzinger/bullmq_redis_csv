import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BullmqModule } from '../bullmq/bullmq.module';
import { ActorsController } from './actors.controller';
import { ActorsService } from './actors.service';
import { Actor } from './entities/actor.entity';

@Module({
	imports: [TypeOrmModule.forFeature([Actor]), BullmqModule],
	controllers: [ActorsController],
	providers: [ActorsService],
	exports: [ActorsService]
})
export class ActorsModule {}
