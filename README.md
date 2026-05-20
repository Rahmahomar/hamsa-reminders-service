# Hamsa Reminders Service

Backend microservice for scheduling project reminders.

## Tech Stack

- Node.js 24
- Express
- TypeScript
- Prisma
- MySQL
- Redis
- BullMQ
- Socket.IO
- gRPC
- Swagger
- Jest + Supertest
- Docker

## Features

- JWT protected REST APIs
- Create reminders
- List reminders
- Get reminder by ID
- Update pending reminders
- Soft cancel reminders
- Zod validation
- BullMQ delayed jobs
- Worker that fires reminders
- reminder.fired event queue
- Realtime Socket.IO event
- gRPC server
- Swagger docs
- Jest tests with coverage above 70%

## Environment Variables

Create `.env` in the backend root:

```env
PORT=3000
DATABASE_URL="mysql://root:password@localhost:3307/hamsa_reminders"
JWT_SECRET=supersecret
REDIS_HOST=localhost
REDIS_PORT=6379
GRPC_PORT=50051