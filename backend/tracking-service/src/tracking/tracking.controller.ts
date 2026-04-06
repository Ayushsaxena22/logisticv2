import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
  Inject,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { JwtGuard, RoleGuard } from '../guards/jwt.guard';
import { TrackingGateway } from './tracking.gateway';
import { DriverLocationDto } from './dto/driver-location.dto';

@Controller('api/tracking')
@UseGuards(JwtGuard)
export class TrackingController {
  constructor(
    @Inject('RABBITMQ_SERVICE') private rabbitClient: ClientProxy,
    private readonly trackingGateway: TrackingGateway,
  ) {}

  
  @Post('location')
  @UseGuards(RoleGuard.forRoles('driver'))
  async updateLocation(@Req() req: any, @Body() body: DriverLocationDto) {
    const payload = {
      driverId: req.user.userId,
      orderId: body.orderId,
      latitude: body.latitude,
      longitude: body.longitude,
      timestamp: new Date(),
    };

    try {
      
      this.rabbitClient.emit('driver.location.updated', payload);
    } catch (err) {
      throw new HttpException(
        'Failed to publish location',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    this.trackingGateway.broadcastLocation(payload);

    return { success: true, message: 'Location updated' };
  }

  
  @Get('last-location/:orderId')
  async getLastLocation(@Param('orderId') orderId: string) {
    const location = this.trackingGateway.getLastLocation(orderId);
    return { success: true, data: location };
  }
}