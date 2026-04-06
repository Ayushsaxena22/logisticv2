import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TrackingGateway } from './tracking.gateway';
import { TrackingController } from './tracking.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'RABBITMQ_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
          queue: 'tracking_queue',
          queueOptions: { durable: true },
        },
      },
    ]),
  ],
  providers: [TrackingGateway],
  controllers: [TrackingController],
  exports: [TrackingGateway],
})
export class TrackingModule {} 