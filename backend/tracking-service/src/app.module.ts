import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TrackingModule } from './tracking/tracking.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TrackingModule,
  ],
})
export class AppModule {}