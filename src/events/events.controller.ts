import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';
import { TimingInterceptor } from '../common/timing/timing.interceptor';

import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface AuthenticatedRequest {
  user: {
    id: string;
    email: string;
    roles: string[];
  };
}
@UseInterceptors(TimingInterceptor)
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  // Browse upcoming events
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'organizer', 'student')
  @Get('upcoming')
  findUpcoming(@Req() request: AuthenticatedRequest) {
    return this.eventsService.findUpcoming(
      request.user.id,
      request.user.roles,
    );
  }

  // View one session
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'organizer', 'student')
  @Get(':id/sessions/:sessionId')
  findOneSession(
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.eventsService.findOneSession(
      id, sessionId, request.user.id, request.user.roles,
    );
  }

  // View sessions belonging to an event
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'organizer', 'student')
  @Get(':id/sessions')
  findSessions(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.eventsService.findSessions(
      id, request.user.id, request.user.roles,
    );
  }

  // View one event
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'organizer', 'student')
  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.eventsService.findOne(
      id, request.user.id, request.user.roles,
    );
  }

  // Browse events
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'organizer', 'student')
  @Get()
  findAll(
    @Query() query: FindEventsQueryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.eventsService.findAll(
      query, request.user.id, request.user.roles,
    );
  }

  // Create an event
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'organizer')
  @Post()
  create(
    @Body() body: CreateEventDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.eventsService.create(body, request.user.id);
  }

  // Update an event
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'organizer')
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: UpdateEventDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.eventsService.update(
      id,
      body,
      request.user.id,
      request.user.roles,
    );
  }

  // Delete an event
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'organizer')
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.eventsService.remove(
      id,
      request.user.id,
      request.user.roles,
    );
  }

  // Create a session
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'organizer')
  @Post(':id/sessions')
  createSession(
    @Param('id') id: string,
    @Body() body: CreateSessionDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.eventsService.createSession(
      id,
      body,
      request.user.id,
      request.user.roles,
    );
  }

  // Update a session
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'organizer')
  @Patch(':id/sessions/:sessionId')
  updateSession(
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
    @Body() body: UpdateSessionDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.eventsService.updateSession(
      id,
      sessionId,
      body,
      request.user.id,
      request.user.roles,
    );
  }

  // Delete a session
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'organizer')
  @Delete(':id/sessions/:sessionId')
  removeSession(
    @Param('id') id: string,
    @Param('sessionId') sessionId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.eventsService.removeSession(
      id,
      sessionId,
      request.user.id,
      request.user.roles,
    );
  }
}
