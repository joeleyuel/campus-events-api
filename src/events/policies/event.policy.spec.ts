import { EventPolicy, AuthenticatedUser } from './event.policy';
import { Event } from '../interfaces/event.interface';

describe('EventPolicy', () => {
  let policy: EventPolicy;

  const event: Event = {
    id: 1,
    ownerId: 'organizer-1',
    title: 'Technology Conference',
    description: 'A technology event',
    location: 'Addis Ababa',
    eventDate: '2026-12-10',
    category: 'technology',
    isPublished: false,
  };

  const admin: AuthenticatedUser = {
    id: 'admin-1',
    roles: ['admin'],
  };

  const organizerOwner: AuthenticatedUser = {
    id: 'organizer-1',
    roles: ['organizer'],
  };

  const anotherOrganizer: AuthenticatedUser = {
    id: 'organizer-2',
    roles: ['organizer'],
  };

  const student: AuthenticatedUser = {
    id: 'student-1',
    roles: ['student'],
  };

  beforeEach(() => {
    policy = new EventPolicy();
  });

  describe('canManage', () => {
    it('should allow admin to manage any event', () => {
      expect(policy.canManage(admin, event)).toBe(true);
    });

    it('should allow organizer to manage their own event', () => {
      expect(policy.canManage(organizerOwner, event)).toBe(true);
    });

    it('should deny organizer from managing another organizer event', () => {
      expect(policy.canManage(anotherOrganizer, event)).toBe(false);
    });

    it('should deny students from managing events', () => {
      expect(policy.canManage(student, event)).toBe(false);
    });
  });

  describe('canView', () => {
    it('should allow admin to view unpublished events', () => {
      expect(policy.canView(admin, event)).toBe(true);
    });

    it('should allow the event owner to view their unpublished event', () => {
      expect(policy.canView(organizerOwner, event)).toBe(true);
    });

    it('should deny another organizer from viewing an unpublished event', () => {
      expect(policy.canView(anotherOrganizer, event)).toBe(false);
    });

    it('should deny students from viewing unpublished events', () => {
      expect(policy.canView(student, event)).toBe(false);
    });

    it('should allow students to view published events', () => {
      const publishedEvent = { ...event, isPublished: true };

      expect(policy.canView(student, publishedEvent)).toBe(true);
    });
  });
});
