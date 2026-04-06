import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { OrdersGatewayController } from './orders.controller'; 
@Module({
  imports: [
    ClientsModule.register([{
      name: 'ORDER_SERVICE',
      transport: Transport.TCP,
      options: { host: '127.0.0.1', port: 3002 },
    }]),
  ],
  controllers: [OrdersGatewayController],
})
export class OrdersGatewayModule {}