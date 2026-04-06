import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthGatewayModule } from './auth/auth.module';
import { OrdersGatewayModule } from './orders/orders.module';
import { TrackingModule } from './tracking/tracking.module'; // ← matches class name now

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthGatewayModule,
    OrdersGatewayModule,
    TrackingModule, // ← updated
  ],
})
export class AppModule {}