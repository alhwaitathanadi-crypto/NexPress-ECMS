import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { Injectable, UseGuards } from '@nestjs/common';
import { Notification } from './entities/notification.entity';
import { WsJwtGuard } from '../auth/guards/ws-jwt.guard';

@WebSocketGateway({
  cors: {
    origin: true,
    credentials: true,
  },
})
@UseGuards(WsJwtGuard)
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(private jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    console.log(`[NotificationsGateway] Client attempting to connect: ${client.id}`);
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.split(' ')[1];
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = await this.jwtService.verifyAsync(token);
      // Join a socket room named after the user's ID
      client.join(payload.sub);
    } catch (e) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    // Client disconnected
  }

  sendNotificationToUser(userId: string, notification: Notification) {
    this.server.to(userId).emit('new_notification', notification);
  }

  emitTaskEvent(userId: string, event: string, data: any) {
    this.server.to(userId).emit(event, data);
  }

  emitToTaskParticipants(participantIds: string[], event: string, data: any) {
    participantIds.forEach((id) => {
      this.server.to(id).emit(event, data);
    });
  }
}
