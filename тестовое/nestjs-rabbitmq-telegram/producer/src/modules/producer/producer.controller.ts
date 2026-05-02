import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ProducerService } from './producer.service';
import { SendEventDto } from './dto/send-event.dto';

@ApiTags('Producer')
@Controller('events')
export class ProducerController {
  constructor(private readonly producerService: ProducerService) {}

  @Post('send')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Отправить событие в RabbitMQ' })
  @ApiResponse({ status: 202, description: 'Событие принято в очередь' })
  @ApiResponse({ status: 500, description: 'Ошибка подключения к RabbitMQ' })
  async sendEvent(@Body() dto: SendEventDto) {
    return this.producerService.sendEvent(dto);
  }
}
