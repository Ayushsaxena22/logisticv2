import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const allowedOrigins = new Set(
    (process.env.CORS_ORIGIN || 'http://localhost:3000,http://127.0.0.1:3000')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  );

  // Enable WebSocket adapter (socket.io)
  app.useWebSocketAdapter(new IoAdapter(app));

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      try {
        const url = new URL(origin);
        if (url.port === '3000') {
          return callback(null, true);
        }
      } catch {
        // Fall through to the rejection below.
      }

      return callback(new Error(`Origin ${origin} is not allowed by CORS`), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });

  await app.listen(8080);
  console.log('API Gateway running on port 8080');
  console.log('WebSocket Gateway active on ws://localhost:8080');
}
bootstrap();
