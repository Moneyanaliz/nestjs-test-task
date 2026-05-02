import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { EventPayload } from '../consumer/interfaces/event-payload.interface';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly botToken: string;
  private readonly chatId: string;
  private readonly apiUrl: string;

  constructor(private readonly config: ConfigService) {
    this.botToken = this.config.get<string>('TELEGRAM_BOT_TOKEN', '');
    this.chatId = this.config.get<string>('TELEGRAM_CHAT_ID', '');
    this.apiUrl = `https://api.telegram.org/bot${this.botToken}`;
  }

  async sendNotification(event: EventPayload): Promise<void> {
    if (!this.botToken || !this.chatId) {
      this.logger.warn('TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID не заданы — уведомление пропущено');
      return;
    }

    const message = this.formatMessage(event);

    try {
      await axios.post(`${this.apiUrl}/sendMessage`, {
        chat_id: this.chatId,
        text: message,
        parse_mode: 'HTML',
      });
      this.logger.log(`Telegram уведомление отправлено для события ${event.id}`);
    } catch (error) {
      this.logger.error(`Ошибка отправки Telegram уведомления: ${error.message}`);
      throw error;
    }
  }

  private formatMessage(event: EventPayload): string {
    return (
      `🔔 <b>Новое событие</b>\n\n` +
      `<b>ID:</b> <code>${event.id}</code>\n` +
      `<b>Тип:</b> ${event.type}\n` +
      `<b>Время:</b> ${new Date(event.timestamp).toLocaleString('ru-RU')}\n\n` +
      `<b>Данные:</b>\n<pre>${JSON.stringify(event.data, null, 2)}</pre>`
    );
  }
}
