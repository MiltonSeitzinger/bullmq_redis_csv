import { Module } from '@nestjs/common';
import { ActorsService } from './actors.service';
import { ActorsController } from './actors.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Actor } from './entities/actor.entity';
import { BullmqModule } from 'src/bullmq/bullmq.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Actor]),
    BullmqModule,
  ],
  controllers: [ActorsController],
  providers: [ActorsService],
  exports: [ActorsService],
})
export class ActorsModule {}
