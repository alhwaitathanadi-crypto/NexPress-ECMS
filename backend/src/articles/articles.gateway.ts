import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from '../auth/guards/ws-jwt.guard';

import { ConfigService } from '@nestjs/config';

@WebSocketGateway({
  cors: {
    origin: true,
    credentials: true,
  },
})
@UseGuards(WsJwtGuard)
export class ArticlesGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log(`Client connected for articles: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected for articles: ${client.id}`);
  }

  @SubscribeMessage('join-article-preview')
  handleJoinPreview(client: Socket, articleId: string) {
    client.join(`preview:${articleId}`);
    return { event: 'joined', data: articleId };
  }

  @SubscribeMessage('leave-article-preview')
  handleLeavePreview(client: Socket, articleId: string) {
    client.leave(`preview:${articleId}`);
    return { event: 'left', data: articleId };
  }

  broadcastPreviewUpdate(articleId: string, data: any) {
    this.server.to(`preview:${articleId}`).emit('article:preview-update', data);
  }
}
