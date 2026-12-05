
import { Injectable } from '@nestjs/common';
import { Event } from '../interfaces/event.interface';

export interface AuthenticatedUser {
  id: string;
  roles: string[];
}

@Injectable()
export class EventPolicy {
  // Check whether a user can manage an event
  canManage(user: AuthenticatedUser, event: Event): boolean {
    if (user.roles.includes('admin')) {
      return true;
    }

    if (user.roles.includes('organizer')) {
      return event.ownerId === user.id;
    }

    return false;
  }

  // Check whether a user can view an event
  canView(user: AuthenticatedUser, event: Event): boolean {
    if (user.roles.includes('admin')) {
      return true;
    }

    // Published events are visible to everyone.
    if (event.isPublished) {
      return true;
    }

    // Organizers can view their own unpublished events.
    if (user.roles.includes('organizer')) {
      return event.ownerId === user.id;
    }

    return false;
  }
}
