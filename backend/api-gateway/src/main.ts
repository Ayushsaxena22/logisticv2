import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable WebSocket adapter (socket.io)
  app.useWebSocketAdapter(new IoAdapter(app));

  app.enableCors({
    origin: 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });

  await app.listen(8080);
  console.log('API Gateway running on port 8080');
  console.log('WebSocket Gateway active on ws://localhost:8080');
}
bootstrap();