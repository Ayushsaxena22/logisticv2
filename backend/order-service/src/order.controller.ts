import { Controller, Inject } from '@nestjs/common';
import { MessagePattern, Payload, ClientProxy } from '@nestjs/microservices';
import { OrdersService } from './order.service';

@Controller()
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    @Inject('RABBITMQ_SERVICE') private rabbitClient: ClientProxy,
  ) {}

  @MessagePattern('orders.calculate-price')
  async calculatePrice(@Payload() data: any) {
    try { return { success: true, data: await this.ordersService.calculatePrice(data) }; }
    catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.create')
  async createOrder(@Payload() data: any) {
    try {
      const order = await this.ordersService.createOrder(data.userId, data);

      // Publish order.created event to RabbitMQ
      this.rabbitClient.emit('order.created', {
        orderId: order._id,
        customerId: data.userId,
        customerEmail: data.customerEmail,
        source: order.source,
        destination: order.destination,
        weight: order.weight,
        price: order.price,
        timestamp: new Date(),
      });

      return { success: true, data: order };
    } catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.my-orders')
  async getMyOrders(@Payload() data: any) {
    try { return { success: true, data: await this.ordersService.getMyOrders(data.userId) }; }
    catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.status')
  async getStatus(@Payload() data: any) {
    try { return { success: true, data: await this.ordersService.getMyOrderStatus(data.userId, data.orderId) }; }
    catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.track')
  async getTrack(@Payload() data: any) {
    try { return { success: true, data: await this.ordersService.getMyOrderTrack(data.userId, data.orderId) }; }
    catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.admin.all')
  async getAllOrders() {
    try { return { success: true, data: await this.ordersService.getAllOrders() }; }
    catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.admin.search')
  async searchByDestination(@Payload() data: any) {
    try { return { success: true, data: await this.ordersService.getAdminOrdersByDestination(data.destination) }; }
    catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.admin.suggested-drivers')
  async suggestedDrivers(@Payload() data: any) {
    try { return { success: true, data: await this.ordersService.getSuggestedDrivers(data.destination) }; }
    catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.admin.approve')
  async approveOrder(@Payload() data: any) {
    try { return { success: true, data: await this.ordersService.approveOrder(data.orderId, data.adminId) }; }
    catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.admin.assign-driver')
  async assignDriver(@Payload() data: any) {
    try {
      const order = await this.ordersService.assignDriver(
        data.orderId,
        data.driverId,
        data.adminId,
        data.driverEmail,
      );

      // Publish driver.assigned event to RabbitMQ
      this.rabbitClient.emit('driver.assigned', {
        orderId: data.orderId,
        driverId: data.driverId,
        driverEmail: data.driverEmail,
        timestamp: new Date(),
      });

      return { success: true, data: order };
    } catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.driver.assigned')
  async getDriverOrders(@Payload() data: any) {
    try { return { success: true, data: await this.ordersService.getDriverOrders(data.userId) }; }
    catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.driver.out-for-delivery')
  async markOutForDelivery(@Payload() data: any) {
    try {
      const order = await this.ordersService.markOutForDelivery(data.orderId, data.userId);

      // Publish status change event
      this.rabbitClient.emit('order.status.updated', {
        orderId: data.orderId,
        status: 'out_for_delivery',
        driverId: data.userId,
        timestamp: new Date(),
      });

      return { success: true, data: order };
    } catch (e) { return { success: false, error: e.message }; }
  }

  @MessagePattern('orders.driver.delivered')
  async markDelivered(@Payload() data: any) {
    try {
      const order = await this.ordersService.markDelivered(data.orderId, data.userId);

      // Publish delivered event
      this.rabbitClient.emit('order.status.updated', {
        orderId: data.orderId,
        status: 'delivered',
        driverId: data.userId,
        timestamp: new Date(),
      });

      return { success: true, data: order };
    } catch (e) { return { success: false, error: e.message }; }
  }
}