import { Injectable, Inject, Logger, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { v4 as uuidv4 } from 'uuid';
import { firstValueFrom, timeout, retry, catchError } from 'rxjs';
import { throwError } from 'rxjs';
import { SendEventDto } from './dto/send-event.dto';
import { EventPayload } from './interfaces/event-payload.interface';

@Injectable()
export class ProducerService implements OnModuleInit {
  private readonly logger = new Logger(ProducerService.name);

  constructor(
    @Inject('RABBITMQ_SERVICE') private readonly client: ClientProxy,
  ) {}

  async onModuleInit() {
    await this.client.connect();
    this.logger.log('Producer подключён к RabbitMQ');
  }

  async sendEvent(dto: SendEventDto): Promise<{ success: boolean; messageId: string }> {
    const messageId = uuidv4();
    const payload: EventPayload = {
      id: messageId,
      type: dto.type,
      data: dto.data,
      timestamp: new Date().toISOString(),
    };

    try {
      await firstValueFrom(
        this.client.emit('event_received', payload).pipe(
          timeout(5000),
          retry({ count: 3, delay: 1000 }),
          catchError((err) => {
            this.logger.error(`Ошибка отправки сообщения ${messageId}: ${err.message}`);
            return throwError(() => err);
          }),
        ),
      );

      this.logger.log(`Сообщение отправлено: ${messageId} (тип: ${dto.type})`);
      return { success: true, messageId };
    } catch (error) {
      this.logger.error(`Не удалось отправить сообщение ${messageId} после 3 попыток`);
      throw error;
    }
  }
}
