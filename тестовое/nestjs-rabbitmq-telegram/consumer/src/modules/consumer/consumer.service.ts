import { Injectable, Logger } from '@nestjs/common';
import { TelegramService } from '../telegram/telegram.service';
import { EventPayload } from './interfaces/event-payload.interface';

const MAX_RETRIES = 3;

@Injectable()
export class ConsumerService {
  private readonly logger = new Logger(ConsumerService.name);
  private readonly processedIds = new Set<string>(); // идемпотентность

  constructor(private readonly telegramService: TelegramService) {}

  async processEvent(payload: EventPayload): Promise<void> {
    // Идемпотентность: игнорируем дубликаты
    if (this.processedIds.has(payload.id)) {
      this.logger.warn(`Дубликат события ${payload.id} — пропускаем`);
      return;
    }

    await this.processWithRetry(payload, 1);
  }

  private async processWithRetry(payload: EventPayload, attempt: number): Promise<void> {
    try {
      this.logger.log(`Обработка события ${payload.id} (тип: ${payload.type}), попытка ${attempt}`);

      await this.telegramService.sendNotification(payload);

      this.processedIds.add(payload.id);
      this.logger.log(`Событие ${payload.id} успешно обработано`);
    } catch (error) {
      this.logger.error(`Ошибка обработки события ${payload.id}: ${error.message}`);

      if (attempt < MAX_RETRIES) {
        const delay = attempt * 1000;
        this.logger.log(`Повтор через ${delay}ms (попытка ${attempt + 1}/${MAX_RETRIES})`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        return this.processWithRetry(payload, attempt + 1);
      }

      this.logger.error(`Событие ${payload.id} не обработано после ${MAX_RETRIES} попыток`);
      throw error;
    }
  }
}
