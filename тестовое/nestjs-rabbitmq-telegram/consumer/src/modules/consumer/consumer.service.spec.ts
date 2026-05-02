import { Test, TestingModule } from '@nestjs/testing';
import { ConsumerService } from './consumer.service';
import { TelegramService } from '../telegram/telegram.service';

describe('ConsumerService', () => {
  let service: ConsumerService;
  let telegramService: jest.Mocked<TelegramService>;

  const mockPayload = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    type: 'test.event',
    data: { key: 'value' },
    timestamp: new Date().toISOString(),
  };

  beforeEach(async () => {
    const mockTelegram = {
      sendNotification: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConsumerService,
        { provide: TelegramService, useValue: mockTelegram },
      ],
    }).compile();

    service = module.get<ConsumerService>(ConsumerService);
    telegramService = module.get(TelegramService);
  });

  it('должен обработать событие и отправить уведомление', async () => {
    await service.processEvent(mockPayload);
    expect(telegramService.sendNotification).toHaveBeenCalledWith(mockPayload);
  });

  it('должен игнорировать дубликат события', async () => {
    await service.processEvent(mockPayload);
    await service.processEvent(mockPayload); // дубликат
    expect(telegramService.sendNotification).toHaveBeenCalledTimes(1);
  });

  it('должен повторить обработку при ошибке', async () => {
    telegramService.sendNotification
      .mockRejectedValueOnce(new Error('Временная ошибка'))
      .mockResolvedValueOnce(undefined);

    await service.processEvent(mockPayload);
    expect(telegramService.sendNotification).toHaveBeenCalledTimes(2);
  });
});
