
import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { RolesGuard } from '../common/guards/roles.guard';

@Module({
  controllers: [EventsController],
  providers: [EventsService, RolesGuard],
})
export class EventsModule {}
