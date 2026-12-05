
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { Event } from './interfaces/event.interface';
import { Session } from './interfaces/session.interface';
import { CreateEventDto } from './dto/create-event.dto';
import { FindEventsQueryDto } from './dto/find-events-query.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { EventPolicy } from './policies/event.policy';

@Injectable()
export class EventsService {
  constructor(private readonly eventPolicy: EventPolicy) {}

  private events: Event[] = [
    {
      id: 1,
      ownerId: 'cmwpmxeqm0000oyi5626zgrgl',
      title: 'Tech Innovation Day',
      description: 'A technology and innovation conference.',
      location: 'Main Hall',
      eventDate: '2026-12-15',
      category: 'technology',
      isPublished: true,
    },
    {
      id: 2,
      ownerId: 'cmwpmxeqm0000oyi5626zgrgl',
      title: 'Web Development Workshop',
      description: 'Learn modern web development.',
      location: 'Computer Lab',
      eventDate: '2026-12-20',
      category: 'education',
      isPublished: true,
    },
    {
      id: 3,
      ownerId: 'cmx2utq5g000095i5z1betsto',
      title: 'Campus Football Tournament',
      description: 'Annual college football competition.',
      location: 'Sports Field',
      eventDate: '2026-12-25',
      category: 'sports',
      isPublished: true,
    },
    {
      id: 4,
      ownerId: 'cmx2utq5g000095i5z1betsto',
      title: 'Entrepreneurship Seminar',
      description: 'Explore business and entrepreneurship.',
      location: 'Conference Room',
      eventDate: '2026-11-10',
      category: 'business',
      isPublished: false,
    },
    {
      id: 5,
      ownerId: 'cmwpmxeqm0000oyi5626zgrgl',
      title: 'Cultural Festival',
      description: 'Celebrate different cultures.',
      location: 'Main Hall',
      eventDate: '2027-01-10',
      category: 'culture',
      isPublished: true,
    },
  ];

  private sessions: Session[] = [
    {
      id: 1,
      eventId: 1,
      title: 'Introduction to Artificial Intelligence',
      startsAt: '09:00',
      endsAt: '10:00',
      room: 'Room 101',
    },
    {
      id: 2,
      eventId: 1,
      title: 'Future of Web Development',
      startsAt: '10:30',
      endsAt: '12:00',
      room: 'Room 102',
    },
    {
      id: 3,
      eventId: 2,
      title: 'HTML and CSS Fundamentals',
      startsAt: '09:00',
      endsAt: '10:30',
      room: 'Lab 1',
    },
    {
      id: 4,
      eventId: 2,
      title: 'Building with React',
      startsAt: '11:00',
      endsAt: '12:30',
      room: 'Lab 2',
    },
  ];

  // Check whether a user can view an event.
  private canViewEvent(
    event: Event,
    userId: string,
    roles: string[],
  ): boolean {
    return this.eventPolicy.canView(
      { id: userId, roles },
      event,
    );
  }

  // Find an event that the user is allowed to view.
  private findVisibleEvent(
    id: string,
    userId: string,
    roles: string[],
  ): Event {
    const event = this.findOne(id);

    if (!this.canViewEvent(event, userId, roles)) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  // Get all visible events with filtering, sorting and pagination.
  findAll(
    query: FindEventsQueryDto,
    userId: string,
    roles: string[],
  ) {
    const {
      category,
      location,
      isPublished,
      sortBy,
      order,
    } = query;

    const page = query.page ?? 1;
    const limit = query.limit ?? 5;

    let result = this.events.filter(
      (event) => this.canViewEvent(event, userId, roles),
    );

    // 1. Filtering
    if (category) {
      result = result.filter(
        (event) =>
          event.category.toLowerCase() === category.toLowerCase(),
      );
    }

    if (location) {
      result = result.filter((event) =>
        event.location.toLowerCase().includes(location.toLowerCase()),
      );
    }

    if (isPublished !== undefined) {
      result = result.filter(
        (event) => event.isPublished === isPublished,
      );
    }

    // 2. Sorting
    if (sortBy) {
      result.sort((a, b) => {
        const comparison =
          sortBy === 'title'
            ? a.title.localeCompare(b.title)
            : a.eventDate.localeCompare(b.eventDate);

        return order === 'desc' ? -comparison : comparison;
      });
    }

    // 3. Pagination
    const total = result.length;
    const offset = (page - 1) * limit;
    const items = result.slice(offset, offset + limit);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get upcoming events.
  findUpcoming(userId: string, roles: string[]) {
    const today = new Date().toISOString().split('T')[0];

    return this.events.filter(
      (event) =>
        event.eventDate >= today &&
        this.canViewEvent(event, userId, roles),
    );
  }

  // Get one event.
  findOne(id: string, userId?: string, roles?: string[]) {
    const event = this.events.find(
      (event) => event.id === Number(id),
    );

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (
      userId &&
      roles &&
      !this.canViewEvent(event, userId, roles)
    ) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  // Get sessions belonging to an event.
  findSessions(
    eventId: string,
    userId: string,
    roles: string[],
  ) {
    this.findVisibleEvent(eventId, userId, roles);

    return this.sessions.filter(
      (session) => session.eventId === Number(eventId),
    );
  }

  // Get one session belonging to an event.
  findOneSession(
    eventId: string,
    sessionId: string,
    userId: string,
    roles: string[],
  ) {
    this.findVisibleEvent(eventId, userId, roles);

    const session = this.sessions.find(
      (session) =>
        session.id === Number(sessionId) &&
        session.eventId === Number(eventId),
    );

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return session;
  }

  // Create an event.
  create(dto: CreateEventDto, ownerId: string) {
    const newEvent: Event = {
      id: Math.max(0, ...this.events.map((event) => event.id)) + 1,
      ...dto,
      ownerId,
    };

    this.events.push(newEvent);

    return newEvent;
  }

  // Check whether the user can manage an event.
  private assertCanManageEvent(
    eventId: string,
    userId: string,
    roles: string[],
  ): Event {
    const event = this.findOne(eventId);

    if (this.eventPolicy.canManage({ id: userId, roles }, event)) {
      return event;
    }

    // Hide another organizer's event.
    if (roles.includes('organizer')) {
      throw new NotFoundException('Event not found');
    }

    // Students and other unauthorized roles receive 403.
    throw new ForbiddenException(
      'You are not allowed to manage this event',
    );
  }

  // Update an event.
  update(
    id: string,
    dto: UpdateEventDto,
    userId: string,
    roles: string[],
  ) {
    const event = this.assertCanManageEvent(id, userId, roles);

    Object.assign(event, dto);

    return event;
  }

  // Delete an event and its sessions.
  remove(
    id: string,
    userId: string,
    roles: string[],
  ) {
    this.assertCanManageEvent(id, userId, roles);

    this.events = this.events.filter(
      (event) => event.id !== Number(id),
    );

    this.sessions = this.sessions.filter(
      (session) => session.eventId !== Number(id),
    );

    return {
      message: 'Event deleted successfully',
    };
  }

  // Create a session for an event.
  createSession(
    eventId: string,
    dto: CreateSessionDto,
    userId: string,
    roles: string[],
  ) {
    this.assertCanManageEvent(eventId, userId, roles);

    const newSession: Session = {
      id: Math.max(0, ...this.sessions.map((session) => session.id)) + 1,
      eventId: Number(eventId),
      ...dto,
    };

    this.sessions.push(newSession);

    return newSession;
  }

  // Update a session.
  updateSession(
    eventId: string,
    sessionId: string,
    dto: UpdateSessionDto,
    userId: string,
    roles: string[],
  ) {
    // First, verify permission to manage the parent event.
    this.assertCanManageEvent(eventId, userId, roles);

    // Then, verify that the session belongs to that event.
    const session = this.findOneSession(
      eventId,
      sessionId,
      userId,
      roles,
    );

    Object.assign(session, dto);

    return session;
  }

  // Delete a session.
  removeSession(
    eventId: string,
    sessionId: string,
    userId: string,
    roles: string[],
  ) {
    this.assertCanManageEvent(eventId, userId, roles);

    this.findOneSession(eventId, sessionId, userId, roles);

    this.sessions = this.sessions.filter(
      (session) =>
        !(
          session.id === Number(sessionId) &&
          session.eventId === Number(eventId)
        ),
    );

    return {
      message: 'Session deleted successfully',
    };
  }
}
