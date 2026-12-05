
import { Test, TestingModule } from '@nestjs/testing';
import { EventsService } from './events.service';
import { EventPolicy } from './policies/event.policy';

describe('EventsService', () => {
  let service: EventsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EventsService, EventPolicy],
    }).compile();

    service = module.get<EventsService>(EventsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
