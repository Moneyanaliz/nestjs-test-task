import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { ConsumerService } from './consumer.service';
import { EventPayload } from './interfaces/event-payload.interface';

@Controller()
export class ConsumerController {
  private readonly logger = new Logger(ConsumerController.name);

  constructor(private readonly consumerService: ConsumerService) {}

  @MessagePattern('event_received')
  async handleEvent(
    @Payload() payload: EventPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      await this.consumerService.processEvent(payload);
      channel.ack(originalMsg); // подтверждаем успешную обработку
    } catch (error) {
      this.logger.error(`Не удалось обработать сообщение ${payload?.id}: ${error.message}`);
      channel.nack(originalMsg, false, false); // отклоняем, не возвращаем в очередь (dead-letter)
    }
  }
}
