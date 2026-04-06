import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from './order.schema';

@Injectable()
export class OrdersService {
  constructor(@InjectModel(Order.name) private orderModel: Model<OrderDocument>) {}

  private escapeRegex = (v = '') => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  private buildPrice({ source, destination, weight }: any) {
    const s = source?.trim().toLowerCase();
    const d = destination?.trim().toLowerCase();
    const w = Number(weight);
    if (!s || !d || isNaN(w)) throw new Error('Source, destination and weight are required');
    if (w <= 0) throw new Error('Weight must be greater than 0');
    return 50 + w * 20 + (s === d ? 30 : 80);
  }

  async calculatePrice(data: any) {
    const price = this.buildPrice(data);
    return {
      source: data.source?.trim(),
      destination: data.destination?.trim(),
      weight: Number(data.weight),
      price
    };
  }

async createOrder(userId: string, data: any) {
  const source = data.source?.trim();
  const destination = data.destination?.trim();
  const weight = Number(data.weight);
  const price = this.buildPrice({ source, destination, weight });

  return this.orderModel.create({
    customer: userId,
    customerEmail: data.customerEmail || '',  // ← save email
    source,
    destination,
    weight,
    price,
    status: 'pending',
    timeline: [{
      status: 'pending',
      note: 'Order placed by customer',
      changedBy: userId,
      role: 'customer'
    }],
  });
}

  async getMyOrders(userId: string) {
    return this.orderModel.find({ customer: userId }).sort({ createdAt: -1 });
  }

  async getMyOrderStatus(userId: string, orderId: string) {
    const order = await this.orderModel.findOne({ _id: orderId, customer: userId });
    if (!order) throw new Error('Order not found');
    return {
      orderId: order._id,
      status: order.status,
      updatedAt: order['updatedAt']
    };
  }

  async getMyOrderTrack(userId: string, orderId: string) {
    const order = await this.orderModel.findOne({ _id: orderId, customer: userId });
    if (!order) throw new Error('Order not found');
    return [...order.timeline].sort(
      (a: any, b: any) => new Date(b.at).getTime() - new Date(a.at).getTime()
    );
  }

  // ← REMOVED .populate() — User model not available in this service
  async getAllOrders() {
    return this.orderModel.find().sort({ createdAt: -1 });
  }

  async getAdminOrdersByDestination(destination: string) {
    const q = (destination || '').trim();
    if (!q) throw new Error('Destination is required');
    const regex = new RegExp(this.escapeRegex(q), 'i');
    // ← REMOVED .populate()
    return this.orderModel.find({ destination: regex }).sort({ createdAt: -1 });
  }

  async getSuggestedDrivers(destination: string) {
    const q = (destination || '').trim();
    if (!q) throw new Error('Destination is required');
    const regex = new RegExp(`^${this.escapeRegex(q)}$`, 'i');
    // ← REMOVED .populate()
    const orders = await this.orderModel
      .find({ destination: regex, driver: { $ne: null } })
      .sort({ createdAt: -1 });

    const seen = new Set();
    const drivers: any[] = [];
    for (const o of orders) {
      if (!o.driver) continue;
      const id = String(o.driver);
      if (seen.has(id)) continue;
      seen.add(id);
      // Return just the driver ID — frontend can match with drivers list
      drivers.push({ _id: o.driver });
    }
    return drivers;
  }

  async approveOrder(orderId: string, adminId: string) {
    const order = await this.orderModel.findById(orderId);
    if (!order) throw new Error('Order not found');
    if (order.status !== 'pending') throw new Error('Only pending order can be approved');
    order.status = 'approved';
    order.timeline.push({
      status: 'approved',
      note: 'Approved by admin',
      changedBy: adminId as any,
      role: 'admin',
      at: new Date()
    });
    await order.save();
    return order;
  }

 async assignDriver(orderId: string, driverId: string, adminId: string, driverEmail?: string) {
  const order = await this.orderModel.findById(orderId);
  if (!order) throw new Error('Order not found');
  if (!['approved', 'assigned'].includes(order.status)) {
    throw new Error('Order must be approved before assigning driver');
  }
  order.driver = driverId as any;
  order.driverEmail = driverEmail || '';  // ← save driver email
  order.status = 'assigned';
  order.timeline.push({
    status: 'assigned',
    note: 'Driver assigned by admin',
    changedBy: adminId as any,
    role: 'admin',
    at: new Date()
  });
  await order.save();
  return order;
}

  async getDriverOrders(driverId: string) {
    return this.orderModel.find({ driver: driverId }).sort({ createdAt: -1 });
  }

  async markOutForDelivery(orderId: string, driverId: string) {
    const order = await this.orderModel.findOne({ _id: orderId, driver: driverId });
    if (!order) throw new Error('Order not found for this driver');
    if (order.status !== 'assigned') throw new Error('Order must be assigned first');
    order.status = 'out_for_delivery';
    order.timeline.push({
      status: 'out_for_delivery',
      note: 'Out for delivery',
      changedBy: driverId as any,
      role: 'driver',
      at: new Date()
    });
    await order.save();
    return order;
  }

  async markDelivered(orderId: string, driverId: string) {
    const order = await this.orderModel.findOne({ _id: orderId, driver: driverId });
    if (!order) throw new Error('Order not found for this driver');
    if (order.status !== 'out_for_delivery') {
      throw new Error('Order must be out for delivery first');
    }
    order.status = 'delivered';
    order.timeline.push({
      status: 'delivered',
      note: 'Delivered successfully',
      changedBy: driverId as any,
      role: 'driver',
      at: new Date()
    });
    await order.save();
    return order;
  }
}