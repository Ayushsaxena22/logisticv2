import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import * as jwt from 'jsonwebtoken';
 
@WebSocketGateway({
  cors: {
    origin: 'http://localhost:3000',
    credentials: true,
  },
})
export class TrackingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;
 

  private connectedClients = new Map<string, { userId: string; role: string }>();

  private locationStore = new Map<string, {
    driverId: string;
    orderId: string;
    latitude: number;
    longitude: number;
    timestamp: Date;
  }>();
 
  handleConnection(client: Socket) {
    try {
      const rawToken =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization;
 
      if (!rawToken) {
        client.disconnect();
        return;
      }
 
      const token = rawToken.replace('Bearer ', '').trim();
      const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as any;
 
      this.connectedClients.set(client.id, {
        userId: decoded.userId,
        role: decoded.role,
      });
 
      if (decoded.role === 'driver') {
        client.join(`driver:${decoded.userId}`);
      }
 
      console.log(
        `WS connected: ${client.id} | userId: ${decoded.userId} | role: ${decoded.role}`,
      );
    } catch (err) {
      console.warn(`WS auth failed for ${client.id}:`, err.message);
      client.disconnect();
    }
  }
 
  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id);
    console.log(`WS disconnected: ${client.id}`);
  }
 

  @SubscribeMessage('track:order')
  handleTrackOrder(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { orderId: string },
  ) {
    client.join(`order:${data.orderId}`);
    console.log(`Client ${client.id} joined room order:${data.orderId}`);
 
    
    const lastLocation = this.locationStore.get(data.orderId);
    if (lastLocation) {
      client.emit('driver:location', lastLocation);
      console.log(`Sent cached location to ${client.id} for order ${data.orderId}`);
    }
 
    return { event: 'track:subscribed', data: { orderId: data.orderId } };
  }
 
  
  broadcastLocation(payload: {
    driverId: string;
    orderId: string;
    latitude: number;
    longitude: number;
    timestamp: Date;
  }) {
    
    this.locationStore.set(payload.orderId, payload);
 
  
    this.server.to(`order:${payload.orderId}`).emit('driver:location', payload);
  }
 
  
  getLastLocation(orderId: string) {
    return this.locationStore.get(orderId) || null;
  }
 
  
  broadcastOrderEvent(orderId: string, event: string, data: any) {
    this.server.to(`order:${orderId}`).emit(event, data);
  }
}