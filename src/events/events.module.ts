
import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { RolesGuard } from '../common/guards/roles.guard';
import { EventPolicy } from './policies/event.policy';

@Module({
  controllers: [EventsController],
  providers: [EventsService, RolesGuard, EventPolicy],
})
export class EventsModule {}
