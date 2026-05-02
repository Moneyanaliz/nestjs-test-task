# NestJS RabbitMQ + Telegram Microservices

Микросервисная архитектура: **Producer** → RabbitMQ → **Consumer** → Telegram Bot.

## Архитектура

```
POST /events/send
      │
  [Producer]  ──emit──►  [RabbitMQ: events_queue]  ──►  [Consumer]  ──►  [Telegram Bot]
```

## Быстрый старт

### 1. Настройка переменных окружения

```bash
cp .env.example .env
```

Заполни `.env`:
```
RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672
RABBITMQ_QUEUE=events_queue
TELEGRAM_BOT_TOKEN=<токен от @BotFather>
TELEGRAM_CHAT_ID=<id чата или @username>
```

**Получить токен бота:** напиши @BotFather в Telegram → `/newbot`  
**Получить chat_id:** напиши @userinfobot в Telegram

### 2. Запуск через Docker Compose

```bash
docker-compose up --build
```

Сервисы:
- RabbitMQ Management UI: http://localhost:15672 (guest/guest)
- Producer API: http://localhost:3001
- Swagger UI: http://localhost:3001/api

### 3. Отправить событие

```bash
curl -X POST http://localhost:3001/events/send \
  -H "Content-Type: application/json" \
  -d '{"type": "user.registered", "data": {"userId": 42, "email": "user@example.com"}}'
```

После отправки в Telegram придёт уведомление с данными события.

## Запуск тестов

```bash
# Producer
cd producer && npm install && npm test

# Consumer
cd consumer && npm install && npm test
```

## Структура проекта

```
├── docker-compose.yml
├── .env.example
├── producer/
│   └── src/
│       └── modules/producer/
│           ├── producer.module.ts     # DI + ClientsModule
│           ├── producer.service.ts    # emit + retry + UUID идемпотентность
│           ├── producer.controller.ts # POST /events/send
│           ├── dto/send-event.dto.ts  # валидация входных данных
│           └── producer.service.spec.ts
└── consumer/
    └── src/
        └── modules/
            ├── consumer/
            │   ├── consumer.module.ts
            │   ├── consumer.controller.ts  # @MessagePattern + ручной ack/nack
            │   ├── consumer.service.ts     # retry-логика + дедупликация
            │   └── consumer.service.spec.ts
            └── telegram/
                ├── telegram.module.ts
                └── telegram.service.ts     # Telegram Bot API
```

## Ключевые решения

| Требование | Реализация |
|---|---|
| Идемпотентность | UUID на каждое сообщение + Set обработанных ID |
| Retry при ошибке отправки | `retry({ count: 3 })` в Producer через RxJS |
| Retry при ошибке обработки | Рекурсивный `processWithRetry` с экспоненциальной задержкой |
| Ручное ACK/NACK | `noAck: false` + `channel.ack()` / `channel.nack()` |
| Логирование | NestJS Logger в каждом сервисе |
| Конфигурация | `@nestjs/config` + `.env` |
| Документация API | Swagger на `/api` |
| Тесты | Jest unit tests с моками |
