import { Controller, Post, Get, Patch, Body, Param, Query, Inject, UseGuards, Req, HttpException, HttpStatus } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { JwtGuard, RoleGuard } from '../guards/jwt.guard';

@Controller('api/orders')
@UseGuards(JwtGuard)
export class OrdersGatewayController {
  constructor(@Inject('ORDER_SERVICE') private orderClient: ClientProxy) {}

  private async send(pattern: string, data: any) {
    const res: any = await firstValueFrom(this.orderClient.send(pattern, data));
    if (!res.success) throw new HttpException(res.error, HttpStatus.BAD_REQUEST);
    return res;
  }

  @Post('calculate-price')
  @UseGuards(RoleGuard.forRoles('customer'))
  calculatePrice(@Body() body: any) {
    return this.send('orders.calculate-price', body);
  }
@Post('create-order')
@UseGuards(RoleGuard.forRoles('customer'))
createOrder(@Req() req: any, @Body() body: any) {
  return this.send('orders.create', {
    ...body,
    userId: req.user.userId,
    customerEmail: req.user.email,  
  });
}
  @Get('my-orders')
  @UseGuards(RoleGuard.forRoles('customer'))
  getMyOrders(@Req() req: any) {
    return this.send('orders.my-orders', { userId: req.user.userId });
  }

  @Get('admin/all')
  @UseGuards(RoleGuard.forRoles('admin'))
  getAllOrders() {
    return this.send('orders.admin.all', {});
  }

  @Get('admin/search')
  @UseGuards(RoleGuard.forRoles('admin'))
  searchOrders(@Query('destination') destination: string) {
    return this.send('orders.admin.search', { destination });
  }

  @Get('admin/suggested-drivers')
  @UseGuards(RoleGuard.forRoles('admin'))
  suggestedDrivers(@Query('destination') destination: string) {
    return this.send('orders.admin.suggested-drivers', { destination });
  }

  @Patch('admin/:id/approve')
  @UseGuards(RoleGuard.forRoles('admin'))
  approveOrder(@Param('id') orderId: string, @Req() req: any) {
    return this.send('orders.admin.approve', { orderId, adminId: req.user.userId });
  }

  @Patch('admin/:id/assign-driver')
@UseGuards(RoleGuard.forRoles('admin'))
assignDriver(@Param('id') orderId: string, @Body() body: any, @Req() req: any) {
  return this.send('orders.admin.assign-driver', {
    orderId,
    driverId: body.driverId,
    driverEmail: body.driverEmail, 
    adminId: req.user.userId,
  });
}
  @Get('driver/my-assigned')
  @UseGuards(RoleGuard.forRoles('driver'))
  getDriverOrders(@Req() req: any) {
    return this.send('orders.driver.assigned', { userId: req.user.userId });
  }

  @Patch('driver/:id/out-for-delivery')
  @UseGuards(RoleGuard.forRoles('driver'))
  markOutForDelivery(@Param('id') orderId: string, @Req() req: any) {
    return this.send('orders.driver.out-for-delivery', { orderId, userId: req.user.userId });
  }

  @Patch('driver/:id/delivered')
  @UseGuards(RoleGuard.forRoles('driver'))
  markDelivered(@Param('id') orderId: string, @Req() req: any) {
    return this.send('orders.driver.delivered', { orderId, userId: req.user.userId });
  }

  @Get(':id/status')
  @UseGuards(RoleGuard.forRoles('customer'))
  getStatus(@Param('id') orderId: string, @Req() req: any) {
    return this.send('orders.status', { orderId, userId: req.user.userId });
  }

  @Get(':id/track')
  @UseGuards(RoleGuard.forRoles('customer'))
  getTrack(@Param('id') orderId: string, @Req() req: any) {
    return this.send('orders.track', { orderId, userId: req.user.userId });
  }
}
