import { Module } from '@nestjs/common';
import { GenreService } from './genre.service';
import { GenreController } from './genre.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Genre } from './entities/genre.entity';
import { BullmqModule } from '../bullmq/bullmq.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Genre]),
    BullmqModule,
  ],
  controllers: [GenreController],
  providers: [GenreService],
  exports: [GenreService],
})
export class GenreModule {}
