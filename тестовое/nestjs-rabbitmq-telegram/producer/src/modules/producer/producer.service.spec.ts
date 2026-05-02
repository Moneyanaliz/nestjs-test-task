import { Test, TestingModule } from '@nestjs/testing';
import { ProducerService } from './producer.service';
import { ClientProxy } from '@nestjs/microservices';
import { of } from 'rxjs';

describe('ProducerService', () => {
  let service: ProducerService;
  let clientProxy: jest.Mocked<ClientProxy>;

  beforeEach(async () => {
    const mockClient = {
      connect: jest.fn().mockResolvedValue(undefined),
      emit: jest.fn().mockReturnValue(of({})),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProducerService,
        { provide: 'RABBITMQ_SERVICE', useValue: mockClient },
      ],
    }).compile();

    service = module.get<ProducerService>(ProducerService);
    clientProxy = module.get('RABBITMQ_SERVICE');
    await service.onModuleInit();
  });

  it('должен быть определён', () => {
    expect(service).toBeDefined();
  });

  it('должен отправить событие и вернуть messageId', async () => {
    const result = await service.sendEvent({ type: 'test.event', data: { key: 'value' } });

    expect(result.success).toBe(true);
    expect(result.messageId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(clientProxy.emit).toHaveBeenCalledWith(
      'event_received',
      expect.objectContaining({ type: 'test.event' }),
    );
  });
});
