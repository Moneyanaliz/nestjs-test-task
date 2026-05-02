import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.RMQ,
    options: {
      urls: [process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672'],
      queue: process.env.RABBITMQ_QUEUE || 'events_queue',
      queueOptions: { durable: true },
      noAck: false, // ручное подтверждение
      prefetchCount: 1,
    },
  });

  await app.listen();
  console.log('Consumer запущен, слушает очередь...');
}
bootstrap();
