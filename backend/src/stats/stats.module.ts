import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectViewDay } from './project-view-day.entity';
import { StatsService } from './stats.service';
import { StatsController } from './stats.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectViewDay])],
  providers: [StatsService],
  controllers: [StatsController],
})
export class StatsModule {}
